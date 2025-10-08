import { db } from './database.js'

export class ImportManager {
  constructor(app) {
    this.app = app
    this.importQueue = []
    this.isImporting = false
    this.cancelled = false

    this.init()
  }

  init() {
    this.setupImportUI()
  }

  setupImportUI() {
    // Import button
    const importBtn = document.getElementById('import-btn')
    importBtn?.addEventListener('click', () => {
      this.showImportDialog()
    })

    // File input
    const fileInput = document.getElementById('file-input')
    fileInput?.addEventListener('change', (e) => {
      this.handleFiles(e.target.files)
    })

    // Folder input
    const folderInput = document.getElementById('folder-input')
    folderInput?.addEventListener('change', (e) => {
      this.handleFolder(e.target.files)
    })

    // Modal controls
    const importModal = document.getElementById('import-modal')
    const cancelBtn = importModal?.querySelector('.cancel-btn')
    const confirmBtn = importModal?.querySelector('.confirm-btn')

    cancelBtn?.addEventListener('click', () => {
      this.hideImportDialog()
    })

    confirmBtn?.addEventListener('click', () => {
      this.startImport()
    })

    // Drag and drop
    this.setupDragAndDrop()
  }

  setupDragAndDrop() {
    const appContainer = document.querySelector('.app-container')

    appContainer.addEventListener('dragover', (e) => {
      e.preventDefault()
      appContainer.classList.add('drag-over')
    })

    appContainer.addEventListener('dragleave', () => {
      appContainer.classList.remove('drag-over')
    })

    appContainer.addEventListener('drop', (e) => {
      e.preventDefault()
      appContainer.classList.remove('drag-over')

      const files = Array.from(e.dataTransfer.files)
      this.handleFiles(files)
    })
  }

  showImportDialog() {
    const modal = document.getElementById('import-modal')
    if (modal) {
      modal.classList.remove('hidden')
      this.resetImportDialog()
    }
  }

  hideImportDialog() {
    const modal = document.getElementById('import-modal')
    if (modal) {
      modal.classList.add('hidden')
      this.cancelImport()
    }
  }

  resetImportDialog() {
    // Reset file inputs
    const fileInput = document.getElementById('file-input')
    const folderInput = document.getElementById('folder-input')

    if (fileInput) fileInput.value = ''
    if (folderInput) folderInput.value = ''

    // Reset progress
    this.updateProgress(0)
    this.updateImportStatus('Ready to import')

    // Clear file list
    this.updateFileList([])
  }

  async handleFiles(files) {
    const imageFiles = Array.from(files).filter(file => this.isImageFile(file))

    if (imageFiles.length === 0) {
      this.app.showToast('No image files selected', 'warning')
      return
    }

    this.importQueue = imageFiles
    this.updateFileList(imageFiles)
    this.showImportDialog()
  }

  async handleFolder(files) {
    const imageFiles = Array.from(files).filter(file => this.isImageFile(file))

    if (imageFiles.length === 0) {
      this.app.showToast('No image files found in folder', 'warning')
      return
    }

    this.importQueue = imageFiles
    this.updateFileList(imageFiles)
    this.showImportDialog()
  }

  isImageFile(file) {
    const imageTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/bmp',
      'image/tiff'
    ]

    return imageTypes.includes(file.type) || /\.(jpg|jpeg|png|gif|webp|bmp|tiff)$/i.test(file.name)
  }

  updateFileList(files) {
    const fileList = document.getElementById('import-file-list')
    if (!fileList) return

    const totalSize = files.reduce((sum, file) => sum + file.size, 0)

    fileList.innerHTML = `
      <div class="file-list-header">
        <span>${files.length} files selected</span>
        <span>${this.formatFileSize(totalSize)}</span>
      </div>
      <div class="file-list-items">
        ${files.map(file => `
          <div class="file-list-item">
            <span class="file-name">${file.name}</span>
            <span class="file-size">${this.formatFileSize(file.size)}</span>
          </div>
        `).join('')}
      </div>
    `
  }

  async startImport() {
    if (this.isImporting || this.importQueue.length === 0) {
      return
    }

    this.isImporting = true
    this.cancelled = false

    const confirmBtn = document.querySelector('#import-modal .confirm-btn')
    if (confirmBtn) {
      confirmBtn.disabled = true
      confirmBtn.textContent = 'Importing...'
    }

    try {
      await this.processImportQueue()
      this.app.showToast('Import completed successfully', 'success')
    } catch (error) {
      console.error('Import failed:', error)
      this.app.showToast('Import failed: ' + error.message, 'error')
    } finally {
      this.isImporting = false
      this.hideImportDialog()
      this.app.loadAlbums() // Refresh albums
    }
  }

  async processImportQueue() {
    const totalFiles = this.importQueue.length
    let processedFiles = 0
    let importedFiles = 0
    let skippedFiles = 0

    for (const file of this.importQueue) {
      if (this.cancelled) {
        break
      }

      try {
        this.updateImportStatus(`Importing ${file.name}...`)
        const result = await this.importFile(file)

        if (result.imported) {
          importedFiles++
        } else {
          skippedFiles++
        }

        processedFiles++
        const progress = (processedFiles / totalFiles) * 100
        this.updateProgress(progress)

      } catch (error) {
        console.error('Failed to import file:', file.name, error)
        skippedFiles++
      }
    }

    this.updateImportStatus(`Import complete: ${importedFiles} imported, ${skippedFiles} skipped`)
  }

  async importFile(file) {
    try {
      // Check if file already exists
      const existingPhoto = await db.photos
        .where('file_path')
        .equals(file.name) // In a real app, this would be the full path
        .first()

      if (existingPhoto) {
        return { imported: false, reason: 'duplicate' }
      }

      // Extract EXIF data
      const exifData = await this.extractEXIFData(file)
      const shootingDate = exifData.date || new Date(file.lastModified)

      // Get or create album
      const album = await this.app.managers.album.getAlbumForPhoto(shootingDate)

      // Generate thumbnail
      const thumbnailData = await this.generateThumbnail(file)

      // Add photo to database
      const photoData = {
        filename: file.name,
        file_path: file.name, // In a real app, this would be the full path
        file_size: file.size,
        mime_type: file.type,
        width: exifData.width || 0,
        height: exifData.height || 0,
        shooting_date: shootingDate,
        file_modified_date: new Date(file.lastModified),
        thumbnail_data: thumbnailData,
        album_id: album.id
      }

      const photoId = await db.addPhoto(photoData)

      return { imported: true, photoId: photoId }
    } catch (error) {
      console.error('Failed to import file:', file.name, error)
      throw error
    }
  }

  async extractEXIFData(file) {
    try {
      // For now, we'll use basic file data
      // In a real implementation, we would use piexifjs or similar library
      return {
        date: new Date(file.lastModified),
        width: 0,
        height: 0
      }
    } catch (error) {
      console.error('Failed to extract EXIF data:', error)
      return {
        date: new Date(file.lastModified),
        width: 0,
        height: 0
      }
    }
  }

  async generateThumbnail(file) {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()

      img.onload = () => {
        const maxSize = 200
        let { width, height } = img

        // Calculate thumbnail dimensions
        if (width > height) {
          if (width > maxSize) {
            height = (height * maxSize) / width
            width = maxSize
          }
        } else {
          if (height > maxSize) {
            width = (width * maxSize) / height
            height = maxSize
          }
        }

        canvas.width = width
        canvas.height = height

        // Draw thumbnail
        ctx.drawImage(img, 0, 0, width, height)

        // Convert to blob
        canvas.toBlob((blob) => {
          resolve(blob)
        }, 'image/jpeg', 0.8)
      }

      img.onerror = () => {
        resolve(null)
      }

      img.src = URL.createObjectURL(file)
    })
  }

  cancelImport() {
    this.cancelled = true
    this.isImporting = false
    this.importQueue = []
  }

  updateProgress(percent) {
    const progressBar = document.getElementById('import-progress')
    const progressText = document.getElementById('import-progress-text')

    if (progressBar) {
      progressBar.style.width = `${percent}%`
    }

    if (progressText) {
      progressText.textContent = `${Math.round(percent)}%`
    }
  }

  updateImportStatus(message) {
    const statusElement = document.getElementById('import-status')
    if (statusElement) {
      statusElement.textContent = message
    }
  }

  formatFileSize(bytes) {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  // Batch import options
  async importFromDirectory(directoryHandle) {
    try {
      const files = await this.getFilesFromDirectory(directoryHandle)
      const imageFiles = files.filter(file => this.isImageFile(file))

      if (imageFiles.length === 0) {
        this.app.showToast('No image files found', 'warning')
        return
      }

      this.importQueue = imageFiles
      this.updateFileList(imageFiles)
      this.showImportDialog()
    } catch (error) {
      console.error('Failed to import from directory:', error)
      this.app.showToast('Failed to import from directory', 'error')
    }
  }

  async getFilesFromDirectory(directoryHandle) {
    const files = []
    const entries = await directoryHandle.values()

    for await (const entry of entries) {
      if (entry.kind === 'file') {
        const file = await entry.getFile()
        files.push(file)
      } else if (entry.kind === 'directory') {
        // Recursively get files from subdirectories
        const subDirectoryHandle = await directoryHandle.getDirectoryHandle(entry.name)
        const subFiles = await this.getFilesFromDirectory(subDirectoryHandle)
        files.push(...subFiles)
      }
    }

    return files
  }

  destroy() {
    this.cancelImport()
  }
}