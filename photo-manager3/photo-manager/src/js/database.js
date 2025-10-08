import Dexie from 'dexie'

class PhotoManagerDB extends Dexie {
  constructor() {
    super('PhotoManagerDB')

    this.version(2).stores({
      albums: '++id, name, display_name, year, month, photo_count, cover_photo_id, created_at, updated_at',
      photos: '++id, filename, file_path, file_size, mime_type, width, height, shooting_date, file_modified_date, thumbnail_data, album_id, camera, make, model, iso, aperture, shutter, focal, gps_latitude, gps_longitude, gps_altitude',
      album_order: '++id, album_id, position, created_at, updated_at',
      search_index: '++id, photo_id, search_text',
      settings: 'key, value, updated_at'
    })
  }

  async initialize() {
    try {
      await this.open()

      // Check if settings exist, if not create defaults
      const settingsCount = await this.settings.count()
      if (settingsCount === 0) {
        await this.settings.bulkAdd([
          { key: 'thumbnail_size', value: '200', updated_at: new Date() },
          { key: 'theme', value: 'light', updated_at: new Date() },
          { key: 'last_import_path', value: '', updated_at: new Date() },
          { key: 'auto_create_albums', value: 'true', updated_at: new Date() },
          { key: 'show_hidden_files', value: 'false', updated_at: new Date() }
        ])
      }

      console.log('Database initialized successfully')
      return true
    } catch (error) {
      console.error('Failed to initialize database:', error)
      return false
    }
  }

  async getSetting(key) {
    const setting = await this.settings.get(key)
    return setting ? setting.value : null
  }

  async setSetting(key, value) {
    await this.settings.put({
      key,
      value,
      updated_at: new Date()
    })
  }

  async createAlbum(name, displayName, year, month) {
    try {
      const existingAlbum = await this.albums
        .where('name')
        .equals(name)
        .first()

      if (existingAlbum) {
        return existingAlbum
      }

      const album = await this.transaction('rw', [this.albums, this.album_order], async () => {
        const newAlbum = await this.albums.add({
          name,
          display_name: displayName,
          year,
          month,
          photo_count: 0,
          created_at: new Date(),
          updated_at: new Date()
        })

        const maxPosition = await this.album_order
          .orderBy('position')
          .reverse()
          .first()

        await this.album_order.add({
          album_id: newAlbum,
          position: maxPosition ? maxPosition.position + 1 : 0,
          created_at: new Date(),
          updated_at: new Date()
        })

        return newAlbum
      })

      return album
    } catch (error) {
      console.error('Error creating album:', error)
      throw error
    }
  }

  async addPhoto(photoData) {
    try {
      // Check if photo already exists
      const existingPhoto = await this.photos
        .where('file_path')
        .equals(photoData.file_path)
        .first()

      if (existingPhoto) {
        return existingPhoto
      }

      const photo = await this.photos.add({
        filename: photoData.filename,
        file_path: photoData.file_path,
        file_size: photoData.file_size,
        mime_type: photoData.mime_type,
        width: photoData.width,
        height: photoData.height,
        shooting_date: photoData.shooting_date,
        file_modified_date: photoData.file_modified_date,
        thumbnail_data: photoData.thumbnail_data,
        album_id: photoData.album_id,
        camera: photoData.camera || '',
        make: photoData.make || '',
        model: photoData.model || '',
        iso: photoData.iso || 0,
        aperture: photoData.aperture || 0,
        shutter: photoData.shutter || '',
        focal: photoData.focal || 0,
        gps_latitude: photoData.gps_latitude || null,
        gps_longitude: photoData.gps_longitude || null,
        gps_altitude: photoData.gps_altitude || null
      })

      // Add to search index
      const searchText = [
        photoData.filename,
        photoData.camera,
        photoData.make,
        photoData.model,
        photoData.shooting_date ? new Date(photoData.shooting_date).toLocaleDateString() : '',
        photoData.iso ? `ISO${photoData.iso}` : '',
        photoData.aperture ? `f/${photoData.aperture}` : '',
        photoData.focal ? `${photoData.focal}mm` : ''
      ].filter(Boolean).join(' ').toLowerCase()

      await this.search_index.add({
        photo_id: photo,
        search_text: searchText
      })

      return photo
    } catch (error) {
      console.error('Error adding photo:', error)
      throw error
    }
  }

  async getAlbums() {
    try {
      const albums = await this.transaction('r', [this.albums, this.album_order], async () => {
        const order = await this.album_order
          .orderBy('position')
          .toArray()

        const albumMap = new Map()
        order.forEach(item => {
          albumMap.set(item.album_id, item.position)
        })

        const albums = await this.albums.toArray()

        return albums
          .map(album => ({
            ...album,
            position: albumMap.get(album.id) || 999
          }))
          .sort((a, b) => a.position - b.position)
      })

      return albums
    } catch (error) {
      console.error('Error getting albums:', error)
      return []
    }
  }

  async getAlbumPhotos(albumId) {
    try {
      const photos = await this.photos
        .where('album_id')
        .equals(albumId)
        .toArray()

      return photos
    } catch (error) {
      console.error('Error getting album photos:', error)
      return []
    }
  }

  async searchPhotos(query) {
    try {
      const searchResults = await this.search_index
        .where('search_text')
        .startsWithIgnoreCase(query)
        .toArray()

      const photoIds = searchResults.map(result => result.photo_id)

      if (photoIds.length === 0) {
        return []
      }

      const photos = await this.photos
        .where('id')
        .anyOf(photoIds)
        .toArray()

      return photos
    } catch (error) {
      console.error('Error searching photos:', error)
      return []
    }
  }

  async updateAlbumOrder(albumId, newPosition) {
    try {
      await this.transaction('rw', this.album_order, async () => {
        const currentOrder = await this.album_order
          .where('album_id')
          .equals(albumId)
          .first()

        if (currentOrder && currentOrder.position !== newPosition) {
          await this.album_order.update(currentOrder.id, {
            position: newPosition,
            updated_at: new Date()
          })
        } else if (!currentOrder) {
          // Create new order entry if it doesn't exist
          await this.album_order.add({
            album_id: albumId,
            position: newPosition,
            created_at: new Date(),
            updated_at: new Date()
          })
        }
      })
    } catch (error) {
      console.error('Error updating album order:', error)
      throw error
    }
  }

  async ensureAlbumOrderEntries() {
    try {
      await this.transaction('rw', [this.albums, this.album_order], async () => {
        const albums = await this.albums.toArray()
        const existingOrders = await this.album_order.toArray()
        const existingAlbumIds = new Set(existingOrders.map(order => order.album_id))

        for (let i = 0; i < albums.length; i++) {
          const album = albums[i]
          if (!existingAlbumIds.has(album.id)) {
            await this.album_order.add({
              album_id: album.id,
              position: i,
              created_at: new Date(),
              updated_at: new Date()
            })
          }
        }
      })
    } catch (error) {
      console.error('Error ensuring album order entries:', error)
      throw error
    }
  }

  async deletePhoto(photoId) {
    try {
      await this.transaction('rw', [this.photos, this.search_index], async () => {
        await this.photos.delete(photoId)
        await this.search_index
          .where('photo_id')
          .equals(photoId)
          .delete()
      })
    } catch (error) {
      console.error('Error deleting photo:', error)
      throw error
    }
  }
}

export const db = new PhotoManagerDB()