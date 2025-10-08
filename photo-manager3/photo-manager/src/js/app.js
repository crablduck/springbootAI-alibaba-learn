import { db } from './database.js'
import { AlbumManager } from './album-manager.js'
import { PhotoGrid } from './photo-grid.js'
import { SearchManager } from './search.js'
import { ImportManager } from './import.js'
import { Utils } from './utils.js'

class PhotoManagerApp {
  constructor() {
    this.currentView = 'albums'
    this.currentAlbum = null
    this.selectedPhotos = new Set()
    this.managers = {}

    this.init()
  }

  async init() {
    try {
      // Initialize database
      const dbInitialized = await db.initialize()
      if (!dbInitialized) {
        this.showToast('Failed to initialize database', 'error')
        return
      }

      // Ensure all albums have order entries (for migration)
      await db.ensureAlbumOrderEntries()

      // Initialize managers
      this.managers.album = new AlbumManager(this)
      this.managers.photoGrid = new PhotoGrid(this)
      this.managers.search = new SearchManager(this)
      this.managers.import = new ImportManager(this)

      // Set up event listeners
      this.setupEventListeners()

      // Load initial data
      await this.loadAlbums()

      // Set up theme
      this.setupTheme()

      console.log('Photo Manager App initialized successfully')
    } catch (error) {
      console.error('Failed to initialize app:', error)
      this.showToast('Failed to initialize application', 'error')
    }
  }

  setupEventListeners() {
    // Navigation
    document.getElementById('back-to-albums')?.addEventListener('click', () => {
      this.showAlbumsView()
    })

    // Import button
    document.getElementById('import-btn')?.addEventListener('click', () => {
      this.managers.import.showImportDialog()
    })

    // Organize button
    document.getElementById('organize-btn')?.addEventListener('click', () => {
      this.organizePhotos()
    })

    // Search
    const searchInput = document.getElementById('search-input')
    searchInput?.addEventListener('input', (e) => {
      this.managers.search.handleSearch(e.target.value)
    })

    // View toggle
    document.getElementById('view-toggle')?.addEventListener('change', (e) => {
      this.managers.search.setSearchScope(e.target.value)
    })

    // Batch operations
    document.getElementById('select-all')?.addEventListener('change', (e) => {
      this.toggleSelectAll(e.target.checked)
    })

    document.getElementById('batch-move')?.addEventListener('click', () => {
      this.showBatchMoveDialog()
    })

    document.getElementById('batch-delete')?.addEventListener('click', () => {
      this.showBatchDeleteConfirm()
    })

    // File drop zone
    this.setupDropZone()

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      this.handleKeyboardShortcuts(e)
    })
  }

  setupDropZone() {
    const dropZone = document.getElementById('drop-zone')
    if (!dropZone) return

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault()
      dropZone.classList.add('drag-over')
    })

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('drag-over')
    })

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault()
      dropZone.classList.remove('drag-over')

      const files = Array.from(e.dataTransfer.files)
      this.managers.import.handleFiles(files)
    })
  }

  setupTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light'
    document.documentElement.setAttribute('data-theme', savedTheme)
  }

  async loadAlbums() {
    try {
      const albums = await db.getAlbums()
      await this.managers.album.renderAlbums(albums)
    } catch (error) {
      console.error('Failed to load albums:', error)
      this.showToast('Failed to load albums', 'error')
    }
  }

  async organizePhotos() {
    try {
      this.showToast('Organizing photos into albums...', 'info')

      const organizedCount = await this.managers.album.organizeExistingPhotos()

      if (organizedCount > 0) {
        this.showToast(`Successfully organized ${organizedCount} photos`, 'success')
        // Refresh albums display
        await this.loadAlbums()
      } else {
        this.showToast('All photos are already organized', 'info')
      }
    } catch (error) {
      console.error('Failed to organize photos:', error)
      this.showToast('Failed to organize photos', 'error')
    }
  }

  showAlbumsView() {
    this.currentView = 'albums'
    this.currentAlbum = null
    this.selectedPhotos.clear()

    document.getElementById('albums-view')?.classList.remove('hidden')
    document.getElementById('photos-view')?.classList.add('hidden')
    document.getElementById('back-to-albums')?.classList.add('hidden')

    this.updateUI()
  }

  async showPhotosView(albumId) {
    this.currentView = 'photos'
    this.currentAlbum = albumId
    this.selectedPhotos.clear()

    try {
      const photos = await db.getAlbumPhotos(albumId)
      this.managers.photoGrid.renderPhotos(photos)

      document.getElementById('albums-view')?.classList.add('hidden')
      document.getElementById('photos-view')?.classList.remove('hidden')
      document.getElementById('back-to-albums')?.classList.remove('hidden')

      this.updateUI()
    } catch (error) {
      console.error('Failed to load photos:', error)
      this.showToast('Failed to load photos', 'error')
    }
  }

  toggleSelectAll(selected) {
    const checkboxes = document.querySelectorAll('.photo-checkbox input')
    checkboxes.forEach(checkbox => {
      checkbox.checked = selected
      const photoId = parseInt(checkbox.dataset.photoId)
      if (selected) {
        this.selectedPhotos.add(photoId)
      } else {
        this.selectedPhotos.delete(photoId)
      }
    })

    this.updateUI()
  }

  togglePhotoSelection(photoId, selected) {
    if (selected) {
      this.selectedPhotos.add(photoId)
    } else {
      this.selectedPhotos.delete(photoId)
    }

    this.updateUI()
  }

  showBatchMoveDialog() {
    if (this.selectedPhotos.size === 0) {
      this.showToast('No photos selected', 'warning')
      return
    }

    // Create and show move dialog
    const modal = document.getElementById('move-modal')
    if (modal) {
      modal.classList.remove('hidden')
      // Load albums for selection
      this.loadAlbumsForMove()
    }
  }

  showBatchDeleteConfirm() {
    if (this.selectedPhotos.size === 0) {
      this.showToast('No photos selected', 'warning')
      return
    }

    const modal = document.getElementById('delete-modal')
    if (modal) {
      modal.classList.remove('hidden')
    }
  }

  async loadAlbumsForMove() {
    try {
      const albums = await db.getAlbums()
      const select = document.getElementById('target-album')
      if (select) {
        select.innerHTML = albums
          .filter(album => album.id !== this.currentAlbum)
          .map(album => `<option value="${album.id}">${album.display_name}</option>`)
          .join('')
      }
    } catch (error) {
      console.error('Failed to load albums for move:', error)
    }
  }

  async executeBatchMove(targetAlbumId) {
    try {
      // Implement batch move logic
      this.showToast('Moving photos...', 'success')
      // Close modal
      document.getElementById('move-modal')?.classList.add('hidden')
      this.selectedPhotos.clear()
      this.updateUI()
    } catch (error) {
      console.error('Failed to move photos:', error)
      this.showToast('Failed to move photos', 'error')
    }
  }

  async executeBatchDelete() {
    try {
      // Implement batch delete logic
      this.showToast('Deleting photos...', 'success')
      // Close modal
      document.getElementById('delete-modal')?.classList.add('hidden')
      this.selectedPhotos.clear()
      this.updateUI()
    } catch (error) {
      console.error('Failed to delete photos:', error)
      this.showToast('Failed to delete photos', 'error')
    }
  }

  handleKeyboardShortcuts(e) {
    // Ctrl/Cmd + A: Select all
    if ((e.ctrlKey || e.metaKey) && e.key === 'a' && this.currentView === 'photos') {
      e.preventDefault()
      this.toggleSelectAll(true)
    }

    // Escape: Close modals or deselect
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.add('hidden')
      })
      this.selectedPhotos.clear()
      this.updateUI()
    }

    // Delete: Delete selected photos
    if (e.key === 'Delete' && this.selectedPhotos.size > 0) {
      this.showBatchDeleteConfirm()
    }
  }

  updateUI() {
    // Update batch operation buttons
    const batchButtons = document.querySelectorAll('.batch-operation')
    batchButtons.forEach(button => {
      button.disabled = this.selectedPhotos.size === 0
    })

    // Update select all checkbox
    const selectAll = document.getElementById('select-all')
    if (selectAll) {
      const totalPhotos = document.querySelectorAll('.photo-item').length
      selectAll.checked = this.selectedPhotos.size === totalPhotos && totalPhotos > 0
      selectAll.indeterminate = this.selectedPhotos.size > 0 && this.selectedPhotos.size < totalPhotos
    }

    // Update selection count
    const selectionCount = document.getElementById('selection-count')
    if (selectionCount) {
      selectionCount.textContent = this.selectedPhotos.size > 0
        ? `${this.selectedPhotos.size} selected`
        : ''
    }
  }

  showToast(message, type = 'info') {
    const toast = document.createElement('div')
    toast.className = `toast ${type}`
    toast.textContent = message

    document.body.appendChild(toast)

    setTimeout(() => {
      toast.remove()
    }, 3000)
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new PhotoManagerApp()
  window.app = app // Make app globally accessible for debugging
})