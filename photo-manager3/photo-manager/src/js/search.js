import { db } from './database.js'

export class SearchManager {
  constructor(app) {
    this.app = app
    this.searchTimeout = null
    this.currentQuery = ''
    this.searchScope = 'current' // 'current' or 'all'
    this.searchResults = []

    this.init()
  }

  init() {
    this.setupSearchUI()
  }

  setupSearchUI() {
    const searchInput = document.getElementById('search-input')
    const viewToggle = document.getElementById('view-toggle')

    if (viewToggle) {
      viewToggle.addEventListener('change', (e) => {
        this.setSearchScope(e.target.value)
      })
    }

    // Set initial view toggle state based on current view
    this.updateViewToggle()
  }

  setSearchScope(scope) {
    this.searchScope = scope
    this.updateViewToggle()

    // Re-run current search if there is one
    if (this.currentQuery) {
      this.handleSearch(this.currentQuery)
    }
  }

  updateViewToggle() {
    const viewToggle = document.getElementById('view-toggle')
    if (viewToggle) {
      viewToggle.value = this.searchScope
    }
  }

  async handleSearch(query) {
    this.currentQuery = query

    // Clear previous timeout
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout)
    }

    if (!query.trim()) {
      this.clearSearch()
      return
    }

    // Debounce search
    this.searchTimeout = setTimeout(async () => {
      await this.performSearch(query)
    }, 300)
  }

  async performSearch(query) {
    try {
      this.app.showToast('Searching...', 'info')

      let results = []

      if (this.searchScope === 'all') {
        // Search across all albums
        results = await db.searchPhotos(query)
      } else {
        // Search within current album
        if (this.app.currentAlbum) {
          const albumPhotos = await db.getAlbumPhotos(this.app.currentAlbum)
          results = albumPhotos.filter(photo =>
            photo.filename.toLowerCase().includes(query.toLowerCase()) ||
            photo.file_path.toLowerCase().includes(query.toLowerCase())
          )
        }
      }

      this.searchResults = results
      this.displaySearchResults(results, query)

      if (results.length === 0) {
        this.app.showToast('No photos found', 'info')
      } else {
        this.app.showToast(`Found ${results.length} photos`, 'success')
      }
    } catch (error) {
      console.error('Search failed:', error)
      this.app.showToast('Search failed', 'error')
    }
  }

  displaySearchResults(photos, query) {
    if (this.searchScope === 'all') {
      this.displayGlobalSearchResults(photos, query)
    } else {
      this.displayLocalSearchResults(photos, query)
    }
  }

  displayGlobalSearchResults(photos, query) {
    const photosGrid = document.getElementById('photos-grid')
    if (!photosGrid) return

    if (photos.length === 0) {
      photosGrid.innerHTML = `
        <div class="empty-state">
          <h3>No photos found</h3>
          <p>Try a different search term</p>
        </div>
      `
      return
    }

    // Group photos by album
    const photosByAlbum = this.groupPhotosByAlbum(photos)

    // Show search results grouped by album
    photosGrid.innerHTML = `
      <div class="search-results">
        <div class="search-header">
          <h3>Search Results for "${query}"</h3>
          <p>Found ${photos.length} photos across ${Object.keys(photosByAlbum).length} albums</p>
        </div>
        ${this.createAlbumGroups(photosByAlbum)}
      </div>
    `

    // Add click handlers for album groups
    this.setupAlbumGroupHandlers()
  }

  displayLocalSearchResults(photos, query) {
    const photosGrid = document.getElementById('photos-grid')
    if (!photosGrid) return

    if (photos.length === 0) {
      photosGrid.innerHTML = `
        <div class="empty-state">
          <h3>No photos found</h3>
          <p>Try a different search term</p>
        </div>
      `
      return
    }

    // Filter the current photo grid
    this.app.managers.photoGrid.filterPhotos(query)
  }

  groupPhotosByAlbum(photos) {
    const grouped = {}
    photos.forEach(photo => {
      if (!grouped[photo.album_id]) {
        grouped[photo.album_id] = []
      }
      grouped[photo.album_id].push(photo)
    })
    return grouped
  }

  async createAlbumGroups(photosByAlbum) {
    let html = ''

    for (const [albumId, albumPhotos] of Object.entries(photosByAlbum)) {
      const album = await db.albums.get(parseInt(albumId))
      if (album) {
        html += `
          <div class="album-group" data-album-id="${albumId}">
            <div class="album-group-header">
              <h4>${album.display_name}</h4>
              <span>${albumPhotos.length} photos</span>
            </div>
            <div class="album-group-photos">
              ${albumPhotos.map(photo => this.createSearchResultPhoto(photo)).join('')}
            </div>
          </div>
        `
      }
    }

    return html
  }

  createSearchResultPhoto(photo) {
    return `
      <div class="search-result-photo" data-photo-id="${photo.id}">
        <div class="photo-thumbnail">
          <div class="photo-placeholder">📷</div>
        </div>
        <div class="photo-info">
          <div class="photo-filename">${photo.filename}</div>
          <div class="photo-meta">
            <span class="photo-size">${this.formatFileSize(photo.file_size)}</span>
            <span class="photo-date">${this.formatDate(photo.shooting_date || photo.file_modified_date)}</span>
          </div>
        </div>
      </div>
    `
  }

  setupAlbumGroupHandlers() {
    const albumGroups = document.querySelectorAll('.album-group')
    albumGroups.forEach(group => {
      const header = group.querySelector('.album-group-header')
      header.addEventListener('click', () => {
        const albumId = parseInt(group.dataset.albumId)
        this.app.showPhotosView(albumId)
      })
    })
  }

  clearSearch() {
    this.currentQuery = ''
    this.searchResults = []

    const photosGrid = document.getElementById('photos-grid')
    if (photosGrid && this.app.currentView === 'photos') {
      // Reset photo grid to show all photos
      this.app.managers.photoGrid.filterPhotos('')
    }

    // Clear search input
    const searchInput = document.getElementById('search-input')
    if (searchInput) {
      searchInput.value = ''
    }
  }

  formatFileSize(bytes) {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  formatDate(dateString) {
    if (!dateString) return 'Unknown date'
    const date = new Date(dateString)
    return date.toLocaleDateString()
  }

  // Advanced search features
  async searchByDateRange(startDate, endDate) {
    try {
      const photos = await db.photos
        .where('shooting_date')
        .between(startDate, endDate)
        .toArray()

      return photos
    } catch (error) {
      console.error('Date range search failed:', error)
      return []
    }
  }

  async searchBySize(minSize, maxSize) {
    try {
      const photos = await db.photos
        .where('file_size')
        .between(minSize, maxSize)
        .toArray()

      return photos
    } catch (error) {
      console.error('Size search failed:', error)
      return []
    }
  }

  async searchByType(mimeType) {
    try {
      const photos = await db.photos
        .where('mime_type')
        .equals(mimeType)
        .toArray()

      return photos
    } catch (error) {
      console.error('Type search failed:', error)
      return []
    }
  }

  // Search suggestions
  async getSearchSuggestions(query) {
    if (!query || query.length < 2) {
      return []
    }

    try {
      const photos = await db.searchPhotos(query)
      const suggestions = new Set()

      photos.forEach(photo => {
        // Extract filename suggestions
        if (photo.filename.toLowerCase().includes(query.toLowerCase())) {
          suggestions.add(photo.filename)
        }

        // Extract date suggestions
        if (photo.shooting_date) {
          const date = new Date(photo.shooting_date)
          const dateStr = date.toLocaleDateString()
          if (dateStr.toLowerCase().includes(query.toLowerCase())) {
            suggestions.add(dateStr)
          }
        }
      })

      return Array.from(suggestions).slice(0, 5)
    } catch (error) {
      console.error('Failed to get search suggestions:', error)
      return []
    }
  }

  destroy() {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout)
    }
  }
}