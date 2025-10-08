import { db } from './database.js'

export class AlbumManager {
  constructor(app) {
    this.app = app
    this.sortable = null
    this.selectedAlbums = new Set()
    this.selectedAlbum = null

    this.init()
  }

  init() {
    this.setupSortable()
    this.setupKeyboardShortcuts()
  }

  async setupSortable() {
    const albumsGrid = document.getElementById('albums-grid')
    if (!albumsGrid) return

    try {
      // Show loading state
      albumsGrid.setAttribute('data-sortable-loading', 'true')

      // Dynamically import SortableJS
      const Sortable = await import('sortablejs')

      // Clean up existing sortable instance
      if (this.sortable) {
        this.sortable.destroy()
        this.sortable = null
      }

      this.sortable = Sortable.create(albumsGrid, {
        animation: 150,
        ghostClass: 'dragging',
        chosenClass: 'selected',
        dragClass: 'drag-active',
        handle: '.album-card', // Allow dragging from anywhere on the card
        filter: '.album-actions, .album-action-btn', // Prevent dragging from action buttons
        preventOnFilter: true,
        delay: 200, // Small delay to prevent accidental drags on touch devices
        delayOnTouchStart: true,
        touchStartThreshold: 3,
        onStart: (evt) => {
          // Add drag start effects
          evt.item.style.opacity = '0.5'
          evt.item.style.zIndex = '1000'
          albumsGrid.classList.add('sorting')

          // Clear any selections
          this.clearSelection()

          // Announce for screen readers
          this.announceToScreenReader('Started dragging album')
        },
        onEnd: (evt) => {
          // Clean up drag effects
          evt.item.style.opacity = ''
          evt.item.style.zIndex = ''
          albumsGrid.classList.remove('sorting')

          this.handleAlbumReorder(evt)
        },
        onMove: (evt) => {
          // Add visual feedback during drag
          const draggedElement = evt.dragged
          const targetElement = evt.related

          if (targetElement && targetElement.classList.contains('album-card')) {
            // Add hover effect to potential drop target
            targetElement.style.transform = 'scale(1.02)'
            targetElement.style.boxShadow = '0 5px 15px rgba(0,0,0,0.2)'
          }

          return true // Allow the drop
        },
        onChange: (evt) => {
          // Remove hover effects from all cards
          const allCards = albumsGrid.querySelectorAll('.album-card')
          allCards.forEach(card => {
            if (card !== evt.dragged) {
              card.style.transform = ''
              card.style.boxShadow = ''
            }
          })
        }
      })

      // Add accessibility attributes
      albumsGrid.querySelectorAll('.album-card').forEach(card => {
        card.setAttribute('draggable', 'true')
        card.setAttribute('role', 'listitem')
        card.setAttribute('aria-grabbed', 'false')
      })

      console.log('Drag and drop functionality initialized successfully')
    } catch (error) {
      console.error('Failed to initialize drag and drop:', error)
      this.app.showToast('Failed to initialize drag and drop', 'error')
    } finally {
      // Remove loading state
      albumsGrid.removeAttribute('data-sortable-loading')
    }
  }

  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Only handle keyboard shortcuts when in albums view
      if (this.app.currentView !== 'albums') return

      // Ctrl/Cmd + A: Select all albums (for future batch operations)
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault()
        this.selectAllAlbums()
      }

      // Escape: Close any modals or deselect
      if (e.key === 'Escape') {
        this.clearSelection()
      }

      // Delete: Delete selected albums
      if (e.key === 'Delete' && this.selectedAlbums.size > 0) {
        e.preventDefault()
        this.deleteSelectedAlbums()
      }

      // Arrow keys: Navigate between albums
      if (e.key.startsWith('Arrow')) {
        e.preventDefault()
        this.navigateAlbums(e.key)
      }

      // Enter: Open selected album
      if (e.key === 'Enter' && this.selectedAlbum) {
        e.preventDefault()
        this.app.showPhotosView(this.selectedAlbum)
      }
    })
  }

  selectAllAlbums() {
    const albumCards = document.querySelectorAll('.album-card')
    albumCards.forEach(card => {
      card.classList.add('selected')
    })
    this.app.showToast('All albums selected', 'info')
  }

  clearSelection() {
    const albumCards = document.querySelectorAll('.album-card')
    albumCards.forEach(card => {
      card.classList.remove('selected')
    })
    this.selectedAlbums = new Set()
    this.selectedAlbum = null
  }

  announceToScreenReader(message) {
    const announcement = document.createElement('div')
    announcement.setAttribute('aria-live', 'polite')
    announcement.setAttribute('aria-atomic', 'true')
    announcement.setAttribute('aria-hidden', 'false')
    announcement.style.position = 'absolute'
    announcement.style.left = '-10000px'
    announcement.style.width = '1px'
    announcement.style.height = '1px'
    announcement.style.overflow = 'hidden'
    announcement.textContent = message

    document.body.appendChild(announcement)

    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement)
    }, 1000)
  }

  navigateAlbums(direction) {
    const albumCards = Array.from(document.querySelectorAll('.album-card'))
    if (albumCards.length === 0) return

    const currentSelected = document.querySelector('.album-card.selected')
    let currentIndex = -1

    if (currentSelected) {
      currentIndex = albumCards.indexOf(currentSelected)
    }

    let newIndex
    switch (direction) {
      case 'ArrowUp':
        newIndex = currentIndex > 0 ? currentIndex - 1 : albumCards.length - 1
        break
      case 'ArrowDown':
        newIndex = currentIndex < albumCards.length - 1 ? currentIndex + 1 : 0
        break
      case 'ArrowLeft':
        newIndex = currentIndex > 0 ? currentIndex - 1 : albumCards.length - 1
        break
      case 'ArrowRight':
        newIndex = currentIndex < albumCards.length - 1 ? currentIndex + 1 : 0
        break
    }

    // Clear previous selection
    if (currentSelected) {
      currentSelected.classList.remove('selected')
    }

    // Select new album
    albumCards[newIndex].classList.add('selected')
    albumCards[newIndex].scrollIntoView({ behavior: 'smooth', block: 'nearest' })

    const albumId = parseInt(albumCards[newIndex].dataset.albumId)
    this.selectedAlbum = albumId
  }

  deleteSelectedAlbums() {
    if (this.selectedAlbums.size === 0) return

    const count = this.selectedAlbums.size
    if (confirm(`Are you sure you want to delete ${count} album${count > 1 ? 's' : ''}?`)) {
      this.selectedAlbums.forEach(albumId => {
        this.deleteAlbum(albumId)
      })
      this.selectedAlbums.clear()
    }
  }

  async handleAlbumReorder(evt) {
    const { oldIndex, newIndex, item } = evt
    const albumCards = Array.from(evt.to.children)
    const albumId = parseInt(item.dataset.albumId)
    const albumName = item.querySelector('.album-name')?.textContent || 'Album'

    try {
      // Update all album positions in the database
      for (let i = 0; i < albumCards.length; i++) {
        const cardAlbumId = parseInt(albumCards[i].dataset.albumId)
        await db.updateAlbumOrder(cardAlbumId, i)
      }

      // Show visual feedback
      this.app.showToast('Album order updated', 'success')

      // Announce to screen readers
      this.announceToScreenReader(`${albumName} moved from position ${oldIndex + 1} to position ${newIndex + 1}`)

      // Add animation to confirm the reorder
      item.style.transition = 'transform 0.3s ease'
      item.style.transform = 'scale(1.05)'
      setTimeout(() => {
        item.style.transform = 'scale(1)'
      }, 200)

    } catch (error) {
      console.error('Failed to update album order:', error)
      this.app.showToast('Failed to update album order', 'error')

      // Revert the change visually
      evt.to.insertBefore(item, evt.to.children[oldIndex])

      // Announce error to screen readers
      this.announceToScreenReader('Failed to update album order')
    }
  }

  async renderAlbums(albums) {
    const albumsGrid = document.getElementById('albums-grid')
    if (!albumsGrid) return

    if (albums.length === 0) {
      albumsGrid.innerHTML = `
        <div class="empty-state">
          <h3>No albums yet</h3>
          <p>Import some photos to get started</p>
          <button class="btn btn-primary" onclick="app.managers.import.showImportDialog()">
            Import Photos
          </button>
        </div>
      `
      return
    }

    // Show loading state
    albumsGrid.innerHTML = `
      <div class="loading">
        <div class="spinner"></div>
        <p>Loading albums...</p>
      </div>
    `

    // Render album cards with async covers
    const albumCards = await Promise.all(
      albums.map(async album => {
        const cover = await this.getAlbumCover(album)
        return this.createAlbumCard(album, cover)
      })
    )

    // Update DOM with loaded albums
    albumsGrid.innerHTML = albumCards.join('')

    // Add click listeners
    albumsGrid.querySelectorAll('.album-card').forEach(card => {
      card.addEventListener('click', () => {
        const albumId = parseInt(card.dataset.albumId)
        this.app.showPhotosView(albumId)
      })
    })

    // Add entrance animation
    albumsGrid.querySelectorAll('.album-card').forEach((card, index) => {
      card.style.opacity = '0'
      card.style.transform = 'translateY(20px)'
      setTimeout(() => {
        card.style.transition = 'opacity 0.3s ease, transform 0.3s ease'
        card.style.opacity = '1'
        card.style.transform = 'translateY(0)'
      }, index * 50) // Stagger animation
    })
  }

  createAlbumCard(album, cover = null) {
    // Parse date_key to get year and month
    let year, month, displayName
    if (album.date_key) {
      [year, month] = album.date_key.split('-').map(Number)
      const albumDate = new Date(year, month - 1)
      const monthName = albumDate.toLocaleDateString('en-US', { month: 'long' })
      displayName = album.display_name || `${monthName} ${year}`
    } else {
      year = new Date().getFullYear()
      month = new Date().getMonth() + 1
      displayName = album.display_name || album.name
    }

    // Determine album type and badges
    let badgeHtml = ''
    let actionsHtml = ''

    if (album.name === 'all-photos') {
      badgeHtml = '<span class="album-badge smart">All Photos</span>'
    } else if (album.name === 'recent') {
      badgeHtml = '<span class="album-badge recent">Recent</span>'
    } else if (album.date_key) {
      const albumDate = new Date(year, month - 1)
      const dateStr = albumDate.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
      })
      badgeHtml = `<span class="album-date">${dateStr}</span>`
    }

    // Add action buttons for regular albums
    if (!album.name.startsWith('all-photos') && !album.name.startsWith('recent')) {
      actionsHtml = `
        <div class="album-actions">
          <button class="album-action-btn" onclick="event.stopPropagation(); app.managers.album.setAlbumCover(${album.id})" title="Set Cover">
            🖼️
          </button>
          <button class="album-action-btn" onclick="event.stopPropagation(); app.managers.album.editAlbum(${album.id})" title="Edit">
            ✏️
          </button>
          <button class="album-action-btn" onclick="event.stopPropagation(); app.managers.album.deleteAlbum(${album.id})" title="Delete">
            🗑️
          </button>
        </div>
      `
    }

    // Generate album stats
    const statsHtml = this.createAlbumStats(album, year, month)

    return `
      <div class="album-card" data-album-id="${album.id}">
        <div class="album-cover">
          ${cover || this.generateAlbumCoverPlaceholder(album)}
          ${badgeHtml}
          ${actionsHtml}
        </div>
        <div class="album-info">
          <h3 class="album-name">
            <span>${displayName}</span>
            ${album.actual_photo_count > 0 ? `<span style="font-size: 0.875rem; font-weight: normal;">📷 ${album.actual_photo_count}</span>` : ''}
          </h3>
          ${statsHtml}
        </div>
      </div>
    `
  }

  createAlbumStats(album, year = null, month = null) {
    const photoCount = album.actual_photo_count || album.photo_count || 0

    if (album.name === 'all-photos') {
      return `
        <div class="album-stats">
          <span class="album-stat">📊 All Photos</span>
          <span class="album-stat">${photoCount} total</span>
        </div>
      `
    } else if (album.name === 'recent') {
      return `
        <div class="album-stats">
          <span class="album-stat">🕐 Last 30 days</span>
          <span class="album-stat">${photoCount} photos</span>
        </div>
      `
    } else {
      const albumYear = year || parseInt(album.date_key?.split('-')[0]) || new Date().getFullYear()
      const albumMonth = month || parseInt(album.date_key?.split('-')[1]) || new Date().getMonth() + 1
      const daysInMonth = new Date(albumYear, albumMonth, 0).getDate()
      const avgPhotosPerDay = photoCount > 0 ? (photoCount / daysInMonth).toFixed(1) : 0

      // Get additional album information
      const hasCover = album.cover_photo_id ? '🖼️' : '📷'
      const sizeText = photoCount === 0 ? 'Empty' :
                     photoCount === 1 ? '1 photo' :
                     `${photoCount} photos`

      return `
        <div class="album-stats">
          <span class="album-stat">${hasCover} ${sizeText}</span>
          <span class="album-stat">${avgPhotosPerDay}/day</span>
        </div>
      `
    }
  }

  async setAlbumCover(albumId) {
    try {
      // Get photos from this album
      const photos = await db.getAlbumPhotos(albumId)

      if (photos.length === 0) {
        this.app.showToast('No photos in this album', 'warning')
        return
      }

      // If there's only one photo, use it automatically
      if (photos.length === 1) {
        const coverPhoto = photos[0]
        await this.updateAlbumCover(albumId, coverPhoto.id)

        // Update the album cover in the database
        await db.run('UPDATE albums SET cover_photo_id = ?, last_modified = CURRENT_TIMESTAMP WHERE id = ?', [coverPhoto.id, albumId])

        await this.app.loadAlbums()
        this.app.showToast('Album cover updated', 'success')
        return
      }

      // For multiple photos, cycle through them with each click
      const albumResult = await db.get('SELECT cover_photo_id FROM albums WHERE id = ?', [albumId])
      const currentCoverId = albumResult && albumResult.values && albumResult.values.length > 0 ? albumResult.values[0][0] : null

      // Find current cover index
      let currentIndex = 0
      if (currentCoverId) {
        currentIndex = photos.findIndex(p => p.id === currentCoverId) || 0
      }

      // Select next photo as cover
      const nextIndex = (currentIndex + 1) % photos.length
      const coverPhoto = photos[nextIndex]

      await this.updateAlbumCover(albumId, coverPhoto.id)

      // Update the album cover in the database
      await db.run('UPDATE albums SET cover_photo_id = ?, last_modified = CURRENT_TIMESTAMP WHERE id = ?', [coverPhoto.id, albumId])

      await this.app.loadAlbums()
      this.app.showToast(`Album cover updated (${nextIndex + 1}/${photos.length})`, 'success')
    } catch (error) {
      console.error('Failed to set album cover:', error)
      this.app.showToast('Failed to set album cover', 'error')
    }
  }

  async editAlbum(albumId) {
    try {
      const albumResult = await db.get('SELECT * FROM albums WHERE id = ?', [albumId])

      if (!albumResult || !albumResult.values || albumResult.values.length === 0) {
        this.app.showToast('Album not found', 'error')
        return
      }

      const album = {
        id: albumResult.values[0][0],
        name: albumResult.values[0][1],
        display_name: albumResult.values[0][1] // In our schema, name is the display name
      }

      // Don't allow editing smart albums
      if (album.name === 'all-photos' || album.name === 'recent') {
        this.app.showToast('Cannot edit smart albums', 'warning')
        return
      }

      // Simple edit dialog - in a real app, you'd have a proper modal
      const newName = prompt('Enter new album name:', album.display_name)

      if (newName && newName.trim() !== '' && newName.trim() !== album.display_name) {
        await db.run('UPDATE albums SET name = ?, last_modified = CURRENT_TIMESTAMP WHERE id = ?', [newName.trim(), albumId])

        // Refresh the albums view
        await this.app.loadAlbums()

        this.app.showToast('Album name updated', 'success')
      }
    } catch (error) {
      console.error('Failed to edit album:', error)
      this.app.showToast('Failed to edit album', 'error')
    }
  }

  async deleteAlbum(albumId) {
    try {
      const albumResult = await db.get('SELECT * FROM albums WHERE id = ?', [albumId])

      if (!albumResult || !albumResult.values || albumResult.values.length === 0) {
        this.app.showToast('Album not found', 'error')
        return
      }

      const album = {
        id: albumResult.values[0][0],
        name: albumResult.values[0][1],
        display_name: albumResult.values[0][1]
      }

      // Don't allow deletion of smart albums
      if (album.name === 'all-photos' || album.name === 'recent') {
        this.app.showToast('Cannot delete smart albums', 'warning')
        return
      }

      if (confirm(`Are you sure you want to delete "${album.display_name}"? This will not delete the photos, only remove them from this album.`)) {
        // Remove album assignment from photos (set to unassigned)
        await db.run('UPDATE photos SET album_id = NULL WHERE album_id = ?', [albumId])

        // Delete the album
        await db.run('DELETE FROM albums WHERE id = ?', [albumId])

        // Refresh the albums view
        await this.app.loadAlbums()

        this.app.showToast('Album deleted successfully', 'success')
      }
    } catch (error) {
      console.error('Failed to delete album:', error)
      this.app.showToast('Failed to delete album', 'error')
    }
  }

  async getAlbumCover(album) {
    if (album.cover_photo_id) {
      try {
        // Try to get the cover photo from database
        const coverPhotoResult = await db.get('SELECT thumbnail_path FROM photos WHERE id = ?', [album.cover_photo_id])
        if (coverPhotoResult && coverPhotoResult.values && coverPhotoResult.values.length > 0) {
          const thumbnailPath = coverPhotoResult.values[0][0]
          if (thumbnailPath) {
            return `<img src="${thumbnailPath}" alt="${album.name}" />`
          }
        }
      } catch (error) {
        console.warn('Failed to load cover photo:', error)
      }
    }

    // If no cover photo, try to get the first photo in the album
    try {
      const photos = await db.getAlbumPhotos(album.id)
      if (photos.length > 0) {
        const firstPhoto = photos[0]
        if (firstPhoto.thumbnail_path) {
          // Update the album cover
          await this.updateAlbumCover(album.id, firstPhoto.id)
          return `<img src="${firstPhoto.thumbnail_path}" alt="${album.name}" />`
        }
      }
    } catch (error) {
      console.warn('Failed to get album photos for cover:', error)
    }

    // Generate a placeholder based on album name
    return this.generateAlbumCoverPlaceholder(album)
  }

  generateAlbumCoverPlaceholder(album) {
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'
    ]

    const icons = ['📷', '🖼️', '🎨', '📸', '📹', '🎬']
    const colorIndex = album.name.charCodeAt(0) % colors.length
    const iconIndex = album.name.charCodeAt(1) % icons.length

    return `
      <div style="
        width: 100%;
        height: 100%;
        background: ${colors[colorIndex]};
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 3rem;
        font-weight: bold;
        position: relative;
        overflow: hidden;
      ">
        <span style="font-size: 3rem; z-index: 1;">${icons[iconIndex]}</span>
        <div style="
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: repeating-linear-gradient(
            45deg,
            transparent,
            transparent 10px,
            rgba(255,255,255,0.1) 10px,
            rgba(255,255,255,0.1) 20px
          );
          animation: shimmer 2s linear infinite;
        "></div>
      </div>
    `
  }

  blobToUrl(blob) {
    if (blob instanceof Blob) {
      return URL.createObjectURL(blob)
    }
    return blob // If it's already a URL
  }

  async createAlbumFromPhotoDate(photoDate) {
    try {
      const year = photoDate.getFullYear()
      const month = photoDate.getMonth() + 1
      const albumName = `${year}-${month.toString().padStart(2, '0')}`
      const dateKey = `${year}-${month.toString().padStart(2, '0')}`
      const monthName = photoDate.toLocaleDateString('en-US', { month: 'long' })
      const displayName = `${monthName} ${year}`

      const albumId = await db.createAlbum(albumName, dateKey)

      // Show success notification
      this.app.showToast(`Created album: ${displayName}`, 'success')

      return { id: albumId, name: albumName, display_name: displayName, date_key: dateKey }
    } catch (error) {
      console.error('Failed to create album:', error)
      throw error
    }
  }

  async getAlbumForPhoto(photoDate) {
    try {
      const year = photoDate.getFullYear()
      const month = photoDate.getMonth() + 1
      const albumName = `${year}-${month.toString().padStart(2, '0')}`

      const albumResult = await db.get('SELECT * FROM albums WHERE name = ?', [albumName])

      if (!albumResult || !albumResult.values || albumResult.values.length === 0) {
        return await this.createAlbumFromPhotoDate(photoDate)
      }

      const album = {
        id: albumResult.values[0][0],
        name: albumResult.values[0][1],
        date_key: albumResult.values[0][2]
      }

      return album
    } catch (error) {
      console.error('Failed to get album for photo:', error)
      throw error
    }
  }

  async updateAlbumPhotoCount(albumId) {
    try {
      const photoCountResult = await db.get('SELECT COUNT(*) as count FROM photos WHERE album_id = ?', [albumId])
      const photoCount = photoCountResult && photoCountResult.values && photoCountResult.values.length > 0 ? photoCountResult.values[0][0] : 0

      await db.run('UPDATE albums SET photo_count = ?, last_modified = CURRENT_TIMESTAMP WHERE id = ?', [photoCount, albumId])

      return photoCount
    } catch (error) {
      console.error('Failed to update album photo count:', error)
      throw error
    }
  }

  async updateAlbumCover(albumId, photoId) {
    try {
      await db.run('UPDATE albums SET cover_photo_id = ?, last_modified = CURRENT_TIMESTAMP WHERE id = ?', [photoId, albumId])
    } catch (error) {
      console.error('Failed to update album cover:', error)
      throw error
    }
  }

  async getAlbumStats() {
    try {
      const albums = await db.getAlbums()
      const totalPhotosResult = await db.get('SELECT COUNT(*) as count FROM photos')
      const totalPhotos = totalPhotosResult && totalPhotosResult.values && totalPhotosResult.values.length > 0 ? totalPhotosResult.values[0][0] : 0

      const stats = {
        totalAlbums: albums.length,
        totalPhotos: totalPhotos,
        oldestAlbum: null,
        newestAlbum: null,
        photosByYear: {}
      }

      if (albums.length > 0) {
        stats.oldestAlbum = albums.reduce((oldest, album) => {
          const albumYear = parseInt(album.date_key?.split('-')[0]) || 0
          const albumMonth = parseInt(album.date_key?.split('-')[1]) || 0
          const oldestYear = parseInt(oldest.date_key?.split('-')[0]) || 0
          const oldestMonth = parseInt(oldest.date_key?.split('-')[1]) || 0
          return albumYear < oldestYear || (albumYear === oldestYear && albumMonth < oldestMonth) ? album : oldest
        })

        stats.newestAlbum = albums.reduce((newest, album) => {
          const albumYear = parseInt(album.date_key?.split('-')[0]) || 0
          const albumMonth = parseInt(album.date_key?.split('-')[1]) || 0
          const newestYear = parseInt(newest.date_key?.split('-')[0]) || 0
          const newestMonth = parseInt(newest.date_key?.split('-')[1]) || 0
          return albumYear > newestYear || (albumYear === newestYear && albumMonth > newestMonth) ? album : newest
        })

        // Group photos by year
        albums.forEach(album => {
          const year = parseInt(album.date_key?.split('-')[0]) || new Date().getFullYear()
          if (!stats.photosByYear[year]) {
            stats.photosByYear[year] = {
              albumCount: 0,
              photoCount: 0
            }
          }
          stats.photosByYear[year].albumCount++
          stats.photosByYear[year].photoCount += album.actual_photo_count || album.photo_count || 0
        })
      }

      return stats
    } catch (error) {
      console.error('Failed to get album stats:', error)
      throw error
    }
  }

  async createSmartAlbums() {
    try {
      const smartAlbums = []

      // Create "All Photos" album
      const totalPhotosResult = await db.get('SELECT COUNT(*) as count FROM photos')
      const totalPhotos = totalPhotosResult && totalPhotosResult.values && totalPhotosResult.values.length > 0 ? totalPhotosResult.values[0][0] : 0

      if (totalPhotos > 0) {
        const allPhotosAlbumResult = await db.get('SELECT * FROM albums WHERE name = ?', ['all-photos'])

        if (!allPhotosAlbumResult || !allPhotosAlbumResult.values || allPhotosAlbumResult.values.length === 0) {
          const albumId = await db.createAlbum('all-photos', 'all-photos')
          smartAlbums.push({ id: albumId, name: 'all-photos' })
        }
      }

      // Create "Recent" album (last 30 days)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const recentPhotosResult = await db.get('SELECT COUNT(*) as count FROM photos WHERE date_taken >= ?', [thirtyDaysAgo.toISOString().split('T')[0]])
      const recentPhotos = recentPhotosResult && recentPhotosResult.values && recentPhotosResult.values.length > 0 ? recentPhotosResult.values[0][0] : 0

      if (recentPhotos > 0) {
        const recentAlbumResult = await db.get('SELECT * FROM albums WHERE name = ?', ['recent'])

        if (!recentAlbumResult || !recentAlbumResult.values || recentAlbumResult.values.length === 0) {
          const albumId = await db.createAlbum('recent', 'recent')
          smartAlbums.push({ id: albumId, name: 'recent' })
        }
      }

      return smartAlbums
    } catch (error) {
      console.error('Failed to create smart albums:', error)
      throw error
    }
  }

  async organizeExistingPhotos() {
    try {
      // Get all photos without albums
      const unorganizedPhotosResult = await db.all('SELECT * FROM photos WHERE album_id IS NULL OR album_id = 0')
      const unorganizedPhotos = unorganizedPhotosResult ? unorganizedPhotosResult.map(row => ({
        id: row.values[0],
        filename: row.values[1],
        date_taken: row.values[2]
      })) : []

      if (unorganizedPhotos.length === 0) {
        return 0
      }

      let organizedCount = 0

      for (const photo of unorganizedPhotos) {
        try {
          const photoDate = new Date(photo.date_taken || Date.now())
          const album = await this.getAlbumForPhoto(photoDate)

          // Update photo with album ID
          await db.run('UPDATE photos SET album_id = ? WHERE id = ?', [album.id, photo.id])

          // Update album photo count
          await this.updateAlbumPhotoCount(album.id)

          organizedCount++
        } catch (error) {
          console.error('Failed to organize photo:', photo.id, error)
        }
      }

      if (organizedCount > 0) {
        this.app.showToast(`Organized ${organizedCount} photos into albums`, 'success')
      }

      return organizedCount
    } catch (error) {
      console.error('Failed to organize existing photos:', error)
      throw error
    }
  }
}