-- Photo Manager Database Schema
-- SQLite database for local photo management

-- Albums table - stores photo collections organized by date
CREATE TABLE IF NOT EXISTS albums (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,                    -- Album name in YYYY-MM format
    display_name TEXT NOT NULL,            -- User-friendly display name
    year INTEGER NOT NULL,                 -- Year part of the album date
    month INTEGER NOT NULL,                -- Month part of the album date
    photo_count INTEGER DEFAULT 0,         -- Number of photos in album
    cover_photo_id INTEGER,                 -- ID of cover photo
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    -- Unique constraint to prevent duplicate albums
    UNIQUE(name, year, month)
);

-- Photos table - stores individual photo information
CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,                 -- Original filename
    file_path TEXT NOT NULL,                -- Full path to the file
    file_size INTEGER NOT NULL,            -- File size in bytes
    mime_type TEXT NOT NULL,               -- MIME type (image/jpeg, etc.)
    width INTEGER,                         -- Image width in pixels
    height INTEGER,                        -- Image height in pixels
    shooting_date DATETIME,                -- EXIF shooting date
    file_modified_date DATETIME NOT NULL,  -- File modification date (fallback)
    thumbnail_data BLOB,                   -- Generated thumbnail data
    album_id INTEGER NOT NULL,             -- Foreign key to albums

    -- Foreign key constraint
    FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE,

    -- Unique constraint to prevent duplicate imports
    UNIQUE(file_path)
);

-- Album order table - stores custom album ordering
CREATE TABLE IF NOT EXISTS album_order (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    album_id INTEGER NOT NULL UNIQUE,      -- Foreign key to albums
    position INTEGER NOT NULL,             -- Display position
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
);

-- Search index table - full-text search for photos
CREATE TABLE IF NOT EXISTS search_index (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    photo_id INTEGER NOT NULL,             -- Foreign key to photos
    search_text TEXT NOT NULL,             -- Text content for searching

    FOREIGN KEY (photo_id) REFERENCES photos(id) ON DELETE CASCADE
);

-- Settings table - application preferences
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_albums_name ON albums(name);
CREATE INDEX IF NOT EXISTS idx_albums_year_month ON albums(year, month);
CREATE INDEX IF NOT EXISTS idx_photos_album_id ON photos(album_id);
CREATE INDEX IF NOT EXISTS idx_photos_shooting_date ON photos(shooting_date);
CREATE INDEX IF NOT EXISTS idx_photos_filename ON photos(filename);
CREATE INDEX IF NOT EXISTS idx_search_index_text ON search_index(search_text);
CREATE INDEX IF NOT EXISTS idx_album_order_position ON album_order(position);

-- Create triggers for maintaining album photo counts
CREATE TRIGGER IF NOT EXISTS update_album_photo_count_after_insert
AFTER INSERT ON photos
BEGIN
    UPDATE albums
    SET photo_count = photo_count + 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.album_id;
END;

CREATE TRIGGER IF NOT EXISTS update_album_photo_count_after_delete
AFTER DELETE ON photos
BEGIN
    UPDATE albums
    SET photo_count = photo_count - 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = OLD.album_id;
END;

CREATE TRIGGER IF NOT EXISTS update_album_photo_count_after_update
AFTER UPDATE OF album_id ON photos
BEGIN
    -- Decrement count from old album
    UPDATE albums
    SET photo_count = photo_count - 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = OLD.album_id;

    -- Increment count for new album
    UPDATE albums
    SET photo_count = photo_count + 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.album_id;
END;

-- Default settings
INSERT OR IGNORE INTO settings (key, value) VALUES
    ('thumbnail_size', '200'),
    ('theme', 'light'),
    ('last_import_path', ''),
    ('auto_create_albums', 'true'),
    ('show_hidden_files', 'false');