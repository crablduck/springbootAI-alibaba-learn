import { db } from './database.js'

export class PhotoGrid {
  constructor(app) {
    this.app = app
    this.virtualScroll = null
    this.thumbnails = new Map()
    this.observer = null

    this.init()
  }

  init() {
    this.setupIntersectionObserver()
  }

  setupIntersectionObserver() {
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              this.loadThumbnail(entry.target)
            }
          })
        },
        {
          rootMargin: '50px'
        }
      )
    }
  }

  renderPhotos(photos) {
    const photosGrid = document.getElementById('photos-grid')
    if (!photosGrid) return

    if (photos.length === 0) {
      photosGrid.innerHTML = `
        <div class="empty-state">
          <h3>No photos in this album</h3>
          <p>Import some photos to get started</p>
        </div>
      `
      return
    }

    photosGrid.innerHTML = photos.map(photo => this.createPhotoItem(photo)).join('')

    // Setup selection listeners
    this.setupPhotoSelection()

    // Setup lazy loading
    this.setupLazyLoading()
  }

  createPhotoItem(photo) {
    const fileSize = this.formatFileSize(photo.file_size)
    const photoDate = photo.shooting_date || photo.file_modified_date
    const formattedDate = new Date(photoDate).toLocaleDateString()

    return `
      <div class="photo-item" data-photo-id="${photo.id}" data-photo="${encodeURIComponent(JSON.stringify(photo))}">
        <div class="photo-thumbnail" data-photo-id="${photo.id}">
          <div class="photo-placeholder">📷</div>
        </div>
        <div class="photo-checkbox">
          <input type="checkbox" data-photo-id="${photo.id}" />
        </div>
        <div class="photo-info">
          <div class="photo-filename">${photo.filename}</div>
          <div class="photo-meta">
            <span class="photo-size">${fileSize}</span>
            <span class="photo-date">${formattedDate}</span>
          </div>
        </div>
      </div>
    `
  }

  setupPhotoSelection() {
    const photoItems = document.querySelectorAll('.photo-item')

    photoItems.forEach(item => {
      const checkbox = item.querySelector('.photo-checkbox input')

      item.addEventListener('click', (e) => {
        if (e.target.type !== 'checkbox') {
          checkbox.checked = !checkbox.checked
          this.app.togglePhotoSelection(
            parseInt(item.dataset.photoId),
            checkbox.checked
          )
        }
      })

      checkbox.addEventListener('change', (e) => {
        e.stopPropagation()
        this.app.togglePhotoSelection(
          parseInt(item.dataset.photoId),
          e.target.checked
        )
      })
    })
  }

  setupLazyLoading() {
    if (this.observer) {
      const thumbnails = document.querySelectorAll('.photo-thumbnail:not(.loaded)')
      thumbnails.forEach(thumbnail => {
        this.observer.observe(thumbnail)
      })
    }
  }

  async loadThumbnail(thumbnailElement) {
    const photoId = parseInt(thumbnailElement.dataset.photoId)

    if (this.thumbnails.has(photoId)) {
      this.displayThumbnail(thumbnailElement, this.thumbnails.get(photoId))
      return
    }

    try {
      // Load thumbnail from database
      const photoResult = await db.get('SELECT thumbnail_path FROM photos WHERE id = ?', [photoId])
      if (photoResult && photoResult.values && photoResult.values.length > 0) {
        const thumbnailPath = photoResult.values[0][0]
        if (thumbnailPath) {
          this.thumbnails.set(photoId, thumbnailPath)
          this.displayThumbnail(thumbnailElement, thumbnailPath)
        } else {
          // Generate thumbnail if not available
          await this.generateThumbnail(photoId, thumbnailElement)
        }
      } else {
        // Generate thumbnail if not available
        await this.generateThumbnail(photoId, thumbnailElement)
      }
    } catch (error) {
      console.error('Failed to load thumbnail:', error)
      this.showPlaceholder(thumbnailElement)
    }
  }

  displayThumbnail(thumbnailElement, thumbnailUrl) {
    const img = document.createElement('img')
    img.src = thumbnailUrl
    img.alt = 'Photo'
    img.onload = () => {
      thumbnailElement.innerHTML = ''
      thumbnailElement.appendChild(img)
      thumbnailElement.classList.add('loaded')
    }
    img.onerror = () => {
      this.showPlaceholder(thumbnailElement)
    }
  }

  showPlaceholder(thumbnailElement) {
    thumbnailElement.innerHTML = '<div class="photo-placeholder">📷</div>'
    thumbnailElement.classList.add('loaded')
  }

  async generateThumbnail(photoId, thumbnailElement) {
    try {
      // Get the photo data from the database
      const photoResult = await db.get('SELECT * FROM photos WHERE id = ?', [photoId])

      if (!photoResult || !photoResult.values || photoResult.values.length === 0) {
        this.showPlaceholder(thumbnailElement)
        return
      }

      const photo = {
        id: photoResult.values[0][0],
        filename: photoResult.values[0][1],
        filepath: photoResult.values[0][2],
        thumbnail_path: photoResult.values[0][6]
      }

      // If we have thumbnail path, use it
      if (photo.thumbnail_path) {
        this.displayThumbnail(thumbnailElement, photo.thumbnail_path)
      } else {
        this.showPlaceholder(thumbnailElement)
      }
    } catch (error) {
      console.error('Failed to generate thumbnail:', error)
      this.showPlaceholder(thumbnailElement)
    }
  }

  blobToUrl(blob) {
    if (blob instanceof Blob) {
      return URL.createObjectURL(blob)
    }
    return blob // If it's already a URL
  }

  formatFileSize(bytes) {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  selectVisiblePhotos() {
    const visiblePhotos = document.querySelectorAll('.photo-item:not([style*="display: none"])')
    const photoIds = Array.from(visiblePhotos).map(item => parseInt(item.dataset.photoId))

    photoIds.forEach(photoId => {
      this.app.selectedPhotos.add(photoId)
    })

    // Update checkboxes
    visiblePhotos.forEach(item => {
      const checkbox = item.querySelector('.photo-checkbox input')
      checkbox.checked = true
    })

    this.app.updateUI()
  }

  deselectAllPhotos() {
    this.app.selectedPhotos.clear()

    const checkboxes = document.querySelectorAll('.photo-checkbox input')
    checkboxes.forEach(checkbox => {
      checkbox.checked = false
    })

    this.app.updateUI()
  }

  getSelectedPhotos() {
    return Array.from(this.app.selectedPhotos)
  }

  filterPhotos(query) {
    const photoItems = document.querySelectorAll('.photo-item')
    const lowerQuery = query.toLowerCase()

    photoItems.forEach(item => {
      const photoData = JSON.parse(decodeURIComponent(item.dataset.photo))
      const matches =
        photoData.filename.toLowerCase().includes(lowerQuery) ||
        photoData.filepath.toLowerCase().includes(lowerQuery)

      item.style.display = matches ? 'block' : 'none'
    })
  }

  sortPhotos(sortBy) {
    const photosGrid = document.getElementById('photos-grid')
    const photoItems = Array.from(photosGrid.children)

    photoItems.sort((a, b) => {
      const photoA = JSON.parse(decodeURIComponent(a.dataset.photo))
      const photoB = JSON.parse(decodeURIComponent(b.dataset.photo))

      switch (sortBy) {
        case 'name':
          return photoA.filename.localeCompare(photoB.filename)
        case 'date':
          const dateA = new Date(photoA.shooting_date || photoA.file_modified_date)
          const dateB = new Date(photoB.shooting_date || photoB.file_modified_date)
          return dateB - dateA
        case 'size':
          return photoB.file_size - photoA.file_size
        default:
          return 0
      }
    })

    // Re-append in new order
    photoItems.forEach(item => {
      photosGrid.appendChild(item)
    })
  }

  destroy() {
    if (this.observer) {
      this.observer.disconnect()
    }

    // Clean up thumbnail URLs
    this.thumbnails.forEach(url => {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url)
      }
    })
    this.thumbnails.clear()
  }
}