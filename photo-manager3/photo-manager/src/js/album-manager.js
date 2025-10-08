import { db } from './database.js'

export class AlbumManager {
  constructor(app) {
    this.app = app
    this.sortable = null

    this.init()
  }

  init() {
    this.setupSortable()
  }

  setupSortable() {
    const albumsGrid = document.getElementById('albums-grid')
    if (!albumsGrid) return

    // Dynamically import SortableJS
    import('sortablejs').then(Sortable => {
      this.sortable = Sortable.create(albumsGrid, {
        animation: 150,
        ghostClass: 'dragging',
        chosenClass: 'selected',
        onEnd: (evt) => {
          this.handleAlbumReorder(evt)
        }
      })
    }).catch(error => {
      console.error('Failed to load SortableJS:', error)
    })
  }

  async handleAlbumReorder(evt) {
    const { oldIndex, newIndex } = evt
    const albumCards = Array.from(evt.to.children)
    const albumId = parseInt(albumCards[newIndex].dataset.albumId)

    try {
      await db.updateAlbumOrder(albumId, newIndex)
      this.app.showToast('Album order updated', 'success')
    } catch (error) {
      console.error('Failed to update album order:', error)
      this.app.showToast('Failed to update album order', 'error')
    }
  }

  renderAlbums(albums) {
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

    albumsGrid.innerHTML = albums.map(album => this.createAlbumCard(album)).join('')

    // Add click listeners
    albumsGrid.querySelectorAll('.album-card').forEach(card => {
      card.addEventListener('click', () => {
        const albumId = parseInt(card.dataset.albumId)
        this.app.showPhotosView(albumId)
      })
    })
  }

  createAlbumCard(album) {
    const albumDate = new Date(album.year, album.month - 1)
    const monthName = albumDate.toLocaleDateString('en-US', { month: 'long' })
    const displayName = album.display_name || `${monthName} ${album.year}`

    return `
      <div class="album-card" data-album-id="${album.id}">
        <div class="album-cover">
          ${this.getAlbumCover(album)}
        </div>
        <div class="album-info">
          <h3 class="album-name">${displayName}</h3>
          <p class="album-count">${album.photo_count} photos</p>
        </div>
      </div>
    `
  }

  getAlbumCover(album) {
    if (album.cover_photo_id) {
      return `<img src="api/thumbnail/${album.cover_photo_id}" alt="${album.name}" />`
    }

    // Generate a placeholder based on album name
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']
    const colorIndex = album.name.charCodeAt(0) % colors.length
    const color = colors[colorIndex]
    const initials = album.name.slice(0, 2).toUpperCase()

    return `
      <div style="
        width: 100%;
        height: 100%;
        background-color: ${color};
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 2rem;
        font-weight: bold;
      ">
        ${initials}
      </div>
    `
  }

  async createAlbumFromPhotoDate(photoDate) {
    try {
      const year = photoDate.getFullYear()
      const month = photoDate.getMonth() + 1
      const albumName = `${year}-${month.toString().padStart(2, '0')}`
      const monthName = photoDate.toLocaleDateString('en-US', { month: 'long' })
      const displayName = `${monthName} ${year}`

      const album = await db.createAlbum(albumName, displayName, year, month)
      return album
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

      const album = await db.albums
        .where('name')
        .equals(albumName)
        .first()

      if (!album) {
        return await this.createAlbumFromPhotoDate(photoDate)
      }

      return album
    } catch (error) {
      console.error('Failed to get album for photo:', error)
      throw error
    }
  }
}