import initSqlJs from 'sql.js'

class DatabaseManager {
  constructor() {
    this.db = null
    this.initialized = false
    this.dbName = 'photo-manager.db'
    this.SQL = null // Store SQL instance for later use
  }

  async initialize() {
    try {
      if (this.initialized) {
        return true
      }

      // Initialize SQL.js with fallback
      try {
        this.SQL = await initSqlJs({
          locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
        })
      } catch (error) {
        console.error('SQL.js initialization failed:', error)
        // Create a mock database for development
        this.createMockDatabase()
        this.initialized = true
        return true
      }

      // Try to load existing database from localStorage
      const savedDb = localStorage.getItem('photo-manager-db')
      if (savedDb) {
        try {
          const data = new Uint8Array(JSON.parse(savedDb))
          this.db = new this.SQL.Database(data)
        } catch (loadError) {
          console.warn('Failed to load saved database, creating new:', loadError)
          this.db = new this.SQL.Database()
          this.createSchema()
        }
      } else {
        // Create new database
        this.db = new this.SQL.Database()
        this.createSchema()
      }

      // Setup auto-save
      this.setupAutoSave()

      this.initialized = true
      console.log('Database initialized successfully')
      return true
    } catch (error) {
      console.error('Failed to initialize database:', error)
      this.createMockDatabase()
      this.initialized = true
      return true
    }
  }

  createMockDatabase() {
    // Create a mock database for development when SQL.js fails
    this.mockData = {
      albums: [
        { id: 1, name: 'Sample Album', display_name: 'Sample Album', date_key: '2024-01', photo_count: 0 }
      ],
      photos: []
    }
    console.log('Mock database created for development')
  }

  async ensureInitialized() {
    if (!this.initialized) {
      await this.initialize()
    }
  }

  createSchema() {
    try {
      // Create albums table
      this.db.run(`
        CREATE TABLE IF NOT EXISTS albums (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL UNIQUE,
          display_name TEXT NOT NULL,
          date_key TEXT NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0,
          photo_count INTEGER NOT NULL DEFAULT 0,
          cover_photo_id INTEGER,
          date_range_start DATE,
          date_range_end DATE,
          created_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          last_modified TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          is_system BOOLEAN NOT NULL DEFAULT 0,
          FOREIGN KEY (cover_photo_id) REFERENCES photos(id) ON DELETE SET NULL
        )
      `)

      // Create photos table
      this.db.run(`
        CREATE TABLE IF NOT EXISTS photos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          filename TEXT NOT NULL,
          filepath TEXT NOT NULL,
          date_taken DATE,
          file_size INTEGER NOT NULL,
          width INTEGER,
          height INTEGER,
          thumbnail_path TEXT,
          format TEXT NOT NULL,
          album_id INTEGER NOT NULL,
          shooting_date DATE,
          file_modified_date TIMESTAMP,
          import_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          last_modified TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          checksum TEXT,
          FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE,
          UNIQUE (filename)
        )
      `)

      // Create search index (virtual table for FTS)
      this.db.run(`
        CREATE VIRTUAL TABLE IF NOT EXISTS search_index USING fts5(
          photo_id,
          filename,
          content,
          tags,
          tokenize='porter unicode61'
        )
      `)

      // Create settings table
      this.db.run(`
        CREATE TABLE IF NOT EXISTS settings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          thumbnail_size INTEGER NOT NULL DEFAULT 200,
          import_path TEXT,
          auto_create_albums BOOLEAN NOT NULL DEFAULT 1,
          show_hidden_files BOOLEAN NOT NULL DEFAULT 0,
          last_export_path TEXT,
          theme TEXT NOT NULL DEFAULT 'light',
          language TEXT NOT NULL DEFAULT 'en',
          created_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `)

      // Create indexes
      this.db.run('CREATE INDEX IF NOT EXISTS idx_photos_album_id ON photos(album_id)')
      this.db.run('CREATE INDEX IF NOT EXISTS idx_photos_date_taken ON photos(date_taken)')
      this.db.run('CREATE INDEX IF NOT EXISTS idx_photos_import_date ON photos(import_date)')
      this.db.run('CREATE INDEX IF NOT EXISTS idx_albums_date_key ON albums(date_key)')
      this.db.run('CREATE INDEX IF NOT EXISTS idx_albums_sort_order ON albums(sort_order)')
      this.db.run('CREATE INDEX IF NOT EXISTS idx_albums_is_system ON albums(is_system)')

      // Create triggers for search index
      this.db.run(`
        CREATE TRIGGER IF NOT EXISTS update_search_index AFTER INSERT ON photos BEGIN
          INSERT INTO search_index (photo_id, filename) VALUES (new.id, new.filename);
        END
      `)

      this.db.run(`
        CREATE TRIGGER IF NOT EXISTS delete_search_index AFTER DELETE ON photos BEGIN
          DELETE FROM search_index WHERE photo_id = old.id;
        END
      `)

      // Initialize default settings
      this.db.run(`
        INSERT OR IGNORE INTO settings (id, thumbnail_size, auto_create_albums, show_hidden_files, theme, language)
        VALUES (1, 200, 1, 0, 'light', 'en')
      `)

      // Create sample album for testing
      this.db.run(`
        INSERT OR IGNORE INTO albums (name, display_name, date_key, sort_order, photo_count, is_system, created_date, last_modified)
        VALUES ('2024-01', 'January 2024', '2024-01', 0, 0, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `)

      console.log('Database schema created successfully')
    } catch (error) {
      console.error('Failed to create schema:', error)
      throw error
    }
  }

  setupAutoSave() {
    // Auto-save every 30 seconds
    setInterval(() => {
      if (this.db) {
        this.saveDatabase()
      }
    }, 30000)

    // Save on page unload
    window.addEventListener('beforeunload', () => {
      if (this.db) {
        this.saveDatabase()
      }
    })
  }

  saveDatabase() {
    try {
      const data = this.db.export()
      localStorage.setItem('photo-manager-db', JSON.stringify(Array.from(data)))
      console.log('Database saved successfully')
    } catch (error) {
      console.error('Failed to save database:', error)
    }
  }

  // Query helper methods
  run(query, params = []) {
    if (!this.db) {
      throw new Error('Database not initialized')
    }
    return this.db.run(query, params)
  }

  all(query, params = []) {
    if (!this.db) {
      throw new Error('Database not initialized')
    }
    try {
      const result = this.db.exec(query, params)
      if (result && result.length > 0) {
        const columns = result[0].columns
        return result[0].values.map(row => {
          const obj = {}
          columns.forEach((col, index) => {
            obj[col] = row[index]
          })
          return obj
        })
      }
      return []
    } catch (error) {
      console.error('Error in all query:', error)
      return []
    }
  }

  get(query, params = []) {
    if (!this.db) {
      throw new Error('Database not initialized')
    }
    try {
      const result = this.db.exec(query, params)
      if (result && result.length > 0) {
        const columns = result[0].columns
        const values = result[0].values[0]

        // Return object format for better compatibility
        const obj = {}
        columns.forEach((col, index) => {
          obj[col] = values[index]
        })
        return obj
      }
      return null
    } catch (error) {
      console.error('Error in get query:', error)
      return null
    }
  }

  // Settings methods
  getSetting(key) {
    try {
      const result = this.get(`SELECT ${key} FROM settings WHERE id = 1`)
      if (result) {
        return result[key]
      }
      return null
    } catch (error) {
      console.error(`Error getting setting ${key}:`, error)
      return null
    }
  }

  setSetting(key, value) {
    try {
      this.run(`UPDATE settings SET ${key} = ?, updated_date = CURRENT_TIMESTAMP WHERE id = 1`, [value])
      this.saveDatabase()
    } catch (error) {
      console.error(`Error setting ${key}:`, error)
      throw error
    }
  }

  // Album methods
  createAlbum(name, dateKey, isSystem = false) {
    try {
      const stmt = this.db.prepare(`
        INSERT INTO albums (name, display_name, date_key, is_system, created_date, last_modified)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `)
      const result = stmt.run([name, name, dateKey, isSystem ? 1 : 0])
      this.saveDatabase()
      return result.lastInsertRowid
    } catch (error) {
      console.error('Error creating album:', error)
      throw error
    }
  }

  getAlbums() {
    try {
      // For SQL.js, we need to handle the result format differently
      const queryResult = this.db.exec(`
        SELECT a.*,
               COUNT(p.id) as actual_photo_count,
               cover.filename as cover_photo_filename
        FROM albums a
        LEFT JOIN photos p ON a.id = p.album_id
        LEFT JOIN photos cover ON a.cover_photo_id = cover.id
        GROUP BY a.id
        ORDER BY a.sort_order, a.date_key
      `)

      let result = []
      if (queryResult && queryResult.length > 0) {
        const columns = queryResult[0].columns
        const values = queryResult[0].values

        result = values.map(row => {
          const obj = {}
          columns.forEach((col, index) => {
            obj[col] = row[index]
          })
          return obj
        })
      }

      // Transform the result to match the expected format
      return result.map(row => ({
        id: row.id,
        name: row.name,
        display_name: row.display_name,
        date_key: row.date_key,
        sort_order: row.sort_order,
        photo_count: row.actual_photo_count || 0,
        actual_photo_count: row.actual_photo_count || 0, // Add this for compatibility
        cover_photo_id: row.cover_photo_id,
        date_range_start: row.date_range_start,
        date_range_end: row.date_range_end,
        created_date: row.created_date,
        last_modified: row.last_modified,
        is_system: row.is_system,
        cover_photo_filename: row.cover_photo_filename
      }))
    } catch (error) {
      console.error('Error getting albums:', error)
      return []
    }
  }

  updateAlbumOrder(albumId, sortOrder) {
    try {
      this.run('UPDATE albums SET sort_order = ?, last_modified = CURRENT_TIMESTAMP WHERE id = ?', [sortOrder, albumId])
      this.saveDatabase()
    } catch (error) {
      console.error('Error updating album order:', error)
      throw error
    }
  }

  updateAlbumPhotoCount(albumId) {
    try {
      const countResult = this.get('SELECT COUNT(*) as count FROM photos WHERE album_id = ?', [albumId])
      const count = countResult ? countResult.count : 0

      this.run('UPDATE albums SET photo_count = ?, last_modified = CURRENT_TIMESTAMP WHERE id = ?', [count, albumId])
      this.saveDatabase()
    } catch (error) {
      console.error('Error updating album photo count:', error)
      throw error
    }
  }

  getAlbumForPhoto(photoDate) {
    try {
      const year = photoDate.getFullYear()
      const month = (photoDate.getMonth() + 1).toString().padStart(2, '0')
      const albumName = `${year}-${month}`

      // Try to find existing album
      let album = this.get('SELECT * FROM albums WHERE name = ?', [albumName])

      if (!album) {
        // Create new album if it doesn't exist
        const albumId = this.createAlbum(albumName, albumName, false)
        album = this.get('SELECT * FROM albums WHERE id = ?', [albumId])
      }

      return album
    } catch (error) {
      console.error('Error getting album for photo:', error)
      throw error
    }
  }

  // Photo methods
  addPhoto(photoData) {
    try {
      const stmt = this.db.prepare(`
        INSERT INTO photos (
          filename, filepath, date_taken, file_size, width, height,
          thumbnail_path, format, album_id, shooting_date, checksum
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      const result = stmt.run([
        photoData.filename,
        photoData.filepath,
        photoData.date_taken,
        photoData.file_size,
        photoData.width,
        photoData.height,
        photoData.thumbnail_path,
        photoData.format,
        photoData.album_id,
        photoData.shooting_date || photoData.date_taken,
        photoData.checksum
      ])

      // Update album photo count
      this.run('UPDATE albums SET photo_count = photo_count + 1 WHERE id = ?', [photoData.album_id])

      this.saveDatabase()
      return result.lastInsertRowid
    } catch (error) {
      console.error('Error adding photo:', error)
      throw error
    }
  }

  getAlbumPhotos(albumId) {
    try {
      // For SQL.js, we need to handle the result format differently
      const queryResult = this.db.exec('SELECT * FROM photos WHERE album_id = ? ORDER BY date_taken DESC, import_date DESC', [albumId])

      let result = []
      if (queryResult && queryResult.length > 0) {
        const columns = queryResult[0].columns
        const values = queryResult[0].values

        result = values.map(row => {
          const obj = {}
          columns.forEach((col, index) => {
            obj[col] = row[index]
          })
          return obj
        })
      }

      // Transform the result to match the expected format
      return result.map(row => ({
        id: row.id,
        filename: row.filename,
        filepath: row.filepath,
        date_taken: row.date_taken,
        file_size: row.file_size,
        width: row.width,
        height: row.height,
        thumbnail_path: row.thumbnail_path,
        format: row.format,
        album_id: row.album_id,
        shooting_date: row.shooting_date,
        file_modified_date: row.file_modified_date,
        import_date: row.import_date,
        last_modified: row.last_modified,
        checksum: row.checksum
      }))
    } catch (error) {
      console.error('Error getting album photos:', error)
      return []
    }
  }

  searchPhotos(query) {
    try {
      // For SQL.js, we need to handle the result format differently
      const queryResult = this.db.exec(`
        SELECT p.* FROM photos p
        WHERE p.filename LIKE ? OR p.filepath LIKE ?
        ORDER BY p.date_taken DESC
      `, [`%${query}%`, `%${query}%`])

      let result = []
      if (queryResult && queryResult.length > 0) {
        const columns = queryResult[0].columns
        const values = queryResult[0].values

        result = values.map(row => {
          const obj = {}
          columns.forEach((col, index) => {
            obj[col] = row[index]
          })
          return obj
        })
      }

      // Transform the result to match the expected format
      return result.map(row => ({
        id: row.id,
        filename: row.filename,
        filepath: row.filepath,
        date_taken: row.date_taken,
        file_size: row.file_size,
        width: row.width,
        height: row.height,
        thumbnail_path: row.thumbnail_path,
        format: row.format,
        album_id: row.album_id,
        shooting_date: row.shooting_date,
        file_modified_date: row.file_modified_date,
        import_date: row.import_date,
        last_modified: row.last_modified,
        checksum: row.checksum
      }))
    } catch (error) {
      console.error('Error searching photos:', error)
      return []
    }
  }

  deletePhoto(photoId) {
    try {
      // Get album_id before deletion
      const photo = this.get('SELECT album_id FROM photos WHERE id = ?', [photoId])

      this.run('DELETE FROM photos WHERE id = ?', [photoId])

      // Update album photo count
      if (photo && photo.album_id) {
        const albumId = photo.album_id
        this.run('UPDATE albums SET photo_count = photo_count - 1 WHERE id = ?', [albumId])
      }

      this.saveDatabase()
    } catch (error) {
      console.error('Error deleting photo:', error)
      throw error
    }
  }
}

export const db = new DatabaseManager()