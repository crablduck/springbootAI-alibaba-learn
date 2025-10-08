import { db } from './database.js'

const loadPiexifjs = async () => {
  try {
    // Try to load from global scope first (CDN)
    if (window.piexifjs) {
      return window.piexifjs
    }

    // Try to require piexifjs (CommonJS approach)
    if (typeof require !== 'undefined') {
      const piexifjs = require('piexifjs')
      return piexifjs
    }

    // If require is not available, try dynamic import with error handling
    try {
      const piexifjsModule = await import('piexifjs')
      // piexifjs exports a module with all the EXIF methods
      return piexifjsModule.default || piexifjsModule
    } catch (importError) {
      console.warn('Dynamic import failed, trying fallback:', importError)
      return null
    }
  } catch (error) {
    console.warn('piexifjs not available, using fallback EXIF extraction', error)
    return null
  }
}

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
      const existingResult = await db.get('SELECT id FROM photos WHERE filepath = ?', [file.name])

      if (existingResult) {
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
        filepath: file.name, // In a real app, this would be the full path
        date_taken: shootingDate,
        file_size: file.size,
        width: exifData.width || 0,
        height: exifData.height || 0,
        thumbnail_path: thumbnailData, // This will be a data URL or path
        format: file.type.split('/')[1], // Extract format from mime type
        album_id: album.id,
        checksum: await this.generateChecksum(file)
      }

      const photoId = await db.addPhoto(photoData)

      // Update album photo count
      await this.app.managers.album.updateAlbumPhotoCount(album.id)

      return { imported: true, photoId: photoId }
    } catch (error) {
      console.error('Failed to import file:', file.name, error)
      throw error
    }
  }

  async extractEXIFData(file) {
    try {
      // Load piexifjs
      const piexif = await loadPiexifjs()

      if (!piexif) {
        // Fallback to basic file data
        return {
          date: new Date(file.lastModified),
          width: 0,
          height: 0,
          camera: '',
          make: '',
          model: '',
          iso: 0,
          aperture: 0,
          shutter: '',
          focal: 0
        }
      }

      // Read file as array buffer for EXIF extraction
      const arrayBuffer = await file.arrayBuffer()

      try {
        // Extract EXIF data
        const exif = piexif.load(arrayBuffer)

        // Parse EXIF data
        const ifd0 = exif['0th'] || {}
        const exifIfd = exif['Exif'] || {}
        const gps = exif['GPS'] || {}

        // Extract date from EXIF
        let exifDate = null
        if (exifIfd['36867']) { // DateTimeOriginal
          exifDate = this.parseEXIFDate(exifIfd['36867'])
        } else if (exifIfd['36868']) { // DateTimeDigitized
          exifDate = this.parseEXIFDate(exifIfd['36868'])
        } else if (ifd0['306']) { // DateTime
          exifDate = this.parseEXIFDate(ifd0['306'])
        }

        // Extract camera info
        const make = ifd0['271'] || '' // Make
        const model = ifd0['272'] || '' // Model
        const camera = make && model ? `${make} ${model}` : (make || model || '')

        // Extract photo settings
        const iso = exifIfd['34855'] || 0 // ISOSpeedRatings
        const aperture = exifIfd['33437'] || 0 // FNumber
        const shutter = exifIfd['33434'] || '' // ExposureTime
        const focal = exifIfd['37386'] || 0 // FocalLength

        // Extract image dimensions
        let width = 0
        let height = 0
        if (exifIfd['40962'] && exifIfd['40963']) {
          width = exifIfd['40962'] // PixelXDimension
          height = exifIfd['40963'] // PixelYDimension
        }

        // Get image dimensions from image tag if not in EXIF
        if (width === 0 || height === 0) {
          const dimensions = await this.getImageDimensions(file)
          width = dimensions.width
          height = dimensions.height
        }

        return {
          date: exifDate || new Date(file.lastModified),
          width,
          height,
          camera,
          make,
          model,
          iso,
          aperture,
          shutter,
          focal,
          gps: gps ? {
            latitude: this.parseGPSLatitude(gps),
            longitude: this.parseGPSLongitude(gps),
            altitude: gps['6'] || 0
          } : null
        }

      } catch (exifError) {
        console.warn('No EXIF data found, using fallback:', exifError)

        // If no EXIF data, get dimensions from the image
        const dimensions = await this.getImageDimensions(file)

        return {
          date: new Date(file.lastModified),
          width: dimensions.width,
          height: dimensions.height,
          camera: '',
          make: '',
          model: '',
          iso: 0,
          aperture: 0,
          shutter: '',
          focal: 0
        }
      }

    } catch (error) {
      console.error('Failed to extract EXIF data:', error)

      // Fallback to basic file data
      try {
        const dimensions = await this.getImageDimensions(file)
        return {
          date: new Date(file.lastModified),
          width: dimensions.width,
          height: dimensions.height,
          camera: '',
          make: '',
          model: '',
          iso: 0,
          aperture: 0,
          shutter: '',
          focal: 0
        }
      } catch (dimError) {
        return {
          date: new Date(file.lastModified),
          width: 0,
          height: 0,
          camera: '',
          make: '',
          model: '',
          iso: 0,
          aperture: 0,
          shutter: '',
          focal: 0
        }
      }
    }
  }

  parseEXIFDate(dateString) {
    try {
      // EXIF date format: "YYYY:MM:DD HH:MM:SS"
      const match = dateString.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})$/)
      if (match) {
        const [, year, month, day, hour, minute, second] = match
        return new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}`)
      }
      return new Date(dateString)
    } catch (error) {
      console.warn('Failed to parse EXIF date:', dateString, error)
      return null
    }
  }

  parseGPSLatitude(gps) {
    try {
      if (!gps['2'] || !gps['1']) return null

      const latitudeRef = gps['1'] // 'N' or 'S'
      const latitude = gps['2'] // Array [degrees, minutes, seconds]

      let lat = latitude[0] + latitude[1] / 60 + latitude[2] / 3600
      if (latitudeRef === 'S') lat = -lat

      return lat
    } catch (error) {
      console.warn('Failed to parse GPS latitude:', error)
      return null
    }
  }

  parseGPSLongitude(gps) {
    try {
      if (!gps['4'] || !gps['3']) return null

      const longitudeRef = gps['3'] // 'E' or 'W'
      const longitude = gps['4'] // Array [degrees, minutes, seconds]

      let lng = longitude[0] + longitude[1] / 60 + longitude[2] / 3600
      if (longitudeRef === 'W') lng = -lng

      return lng
    } catch (error) {
      console.warn('Failed to parse GPS longitude:', error)
      return null
    }
  }

  async getImageDimensions(file) {
    return new Promise((resolve) => {
      const img = new Image()
      img.onload = () => {
        resolve({ width: img.width, height: img.height })
      }
      img.onerror = () => {
        resolve({ width: 0, height: 0 })
      }
      img.src = URL.createObjectURL(file)
    })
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

  async generateChecksum(file) {
    // Simple checksum implementation using file size and last modified
    // In a real implementation, you might want to use a proper hash function
    return `${file.size}-${file.lastModified}-${file.name}`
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