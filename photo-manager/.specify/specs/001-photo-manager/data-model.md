# Data Model Design

## Overview

Photo Manager应用的数据模型设计，支持本地存储、照片管理和AI分析功能。

## Core Entities

### Photo Entity

```java
@Entity
@Table(name = "photos")
public class Photo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String filePath;

    @Column(nullable = false)
    private String fileName;

    @Column(nullable = false)
    private Long fileSize;

    @Column(name = "mime_type")
    private String mimeType;

    @Column(name = "file_hash")
    private String fileHash;

    @Column(name = "date_taken")
    private LocalDateTime dateTaken;

    @Column(name = "date_imported")
    private LocalDateTime dateImported;

    @ElementCollection
    @CollectionTable(name = "photo_metadata")
    private Map<String, String> metadata = new HashMap<>();

    @Lob
    @Column(name = "thumbnail_data")
    private byte[] thumbnailData;

    @Column(name = "width")
    private Integer width;

    @Column(name = "height")
    private Integer height;

    @Column(name = "ai_description")
    private String aiDescription;

    @Column(name = "ai_analyzed_at")
    private LocalDateTime aiAnalyzedAt;

    @Column(name = "ai_confidence")
    private Double aiConfidence;

    @ManyToMany
    @JoinTable(
        name = "photo_tags",
        joinColumns = @JoinColumn(name = "photo_id"),
        inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    private Set<Tag> tags = new HashSet<>();

    @ManyToOne
    @JoinColumn(name = "album_id")
    private Album album;

    // Getters, Setters, Constructors
}
```

### Tag Entity

```java
@Entity
@Table(name = "tags")
public class Tag {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String name;

    @Column(name = "ai_generated")
    private Boolean aiGenerated = false;

    @Column(name = "confidence_score")
    private Double confidenceScore;

    @ManyToMany(mappedBy = "tags")
    private Set<Photo> photos = new HashSet<>();

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    // Getters, Setters, Constructors
}
```

### Album Entity

```java
@Entity
@Table(name = "albums")
public class Album {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 1000)
    private String description;

    @Column(name = "cover_photo_id")
    private Long coverPhotoId;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "album")
    private Set<Photo> photos = new HashSet<>();

    // Getters, Setters, Constructors
}
```

## DTO Objects

### PhotoDTO

```java
public class PhotoDTO {
    private Long id;
    private String fileName;
    private String filePath;
    private Long fileSize;
    private String mimeType;
    private LocalDateTime dateTaken;
    private LocalDateTime dateImported;
    private Integer width;
    private Integer height;
    private String aiDescription;
    private Double aiConfidence;
    private List<String> tags;
    private Long albumId;
    private Map<String, String> metadata;
    private String thumbnailUrl;

    // Getters, Setters, Constructors
}
```

### AlbumDTO

```java
public class AlbumDTO {
    private Long id;
    private String name;
    private String description;
    private Long coverPhotoId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Integer photoCount;
    private List<PhotoDTO> photos;

    // Getters, Setters, Constructors
}
```

## API Endpoints

### Photo Management

```java
@RestController
@RequestMapping("/api/photos")
public class PhotoController {

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<PhotoDTO>> uploadPhoto(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "albumId", required = false) Long albumId) {
        // Implementation
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PhotoDTO>>> getAllPhotos(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "dateImported") String sortBy) {
        // Implementation
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PhotoDTO>> getPhoto(@PathVariable Long id) {
        // Implementation
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<PhotoDTO>> updatePhoto(
            @PathVariable Long id,
            @RequestBody PhotoUpdateRequest request) {
        // Implementation
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePhoto(@PathVariable Long id) {
        // Implementation
    }

    @PostMapping("/{id}/analyze")
    public ResponseEntity<ApiResponse<PhotoDTO>> analyzePhoto(@PathVariable Long id) {
        // Implementation
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<PhotoDTO>>> searchPhotos(
            @RequestParam String query,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        // Implementation
    }
}
```

### Album Management

```java
@RestController
@RequestMapping("/api/albums")
public class AlbumController {

    @PostMapping
    public ResponseEntity<ApiResponse<AlbumDTO>> createAlbum(@RequestBody AlbumCreateRequest request) {
        // Implementation
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AlbumDTO>>> getAllAlbums() {
        // Implementation
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AlbumDTO>> getAlbum(@PathVariable Long id) {
        // Implementation
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AlbumDTO>> updateAlbum(
            @PathVariable Long id,
            @RequestBody AlbumUpdateRequest request) {
        // Implementation
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAlbum(@PathVariable Long id) {
        // Implementation
    }

    @PostMapping("/{id}/photos")
    public ResponseEntity<ApiResponse<AlbumDTO>> addPhotosToAlbum(
            @PathVariable Long id,
            @RequestBody AddPhotosRequest request) {
        // Implementation
    }
}
```

## Database Schema

### Tables

```sql
-- Photos table
CREATE TABLE photos (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    file_path VARCHAR(512) NOT NULL UNIQUE,
    file_name VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100),
    file_hash VARCHAR(64),
    date_taken DATETIME,
    date_imported DATETIME NOT NULL,
    width INT,
    height INT,
    thumbnail_data LONGBLOB,
    ai_description TEXT,
    ai_analyzed_at DATETIME,
    ai_confidence DOUBLE,
    album_id BIGINT,
    FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE SET NULL
);

-- Tags table
CREATE TABLE tags (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    ai_generated BOOLEAN DEFAULT FALSE,
    confidence_score DOUBLE,
    created_at DATETIME NOT NULL
);

-- Photo-Tag relationship
CREATE TABLE photo_tags (
    photo_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    PRIMARY KEY (photo_id, tag_id),
    FOREIGN KEY (photo_id) REFERENCES photos(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

-- Albums table
CREATE TABLE albums (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    cover_photo_id BIGINT,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL
);

-- Photo metadata
CREATE TABLE photo_metadata (
    photo_id BIGINT NOT NULL,
    meta_key VARCHAR(100) NOT NULL,
    meta_value TEXT,
    PRIMARY KEY (photo_id, meta_key),
    FOREIGN KEY (photo_id) REFERENCES photos(id) ON DELETE CASCADE
);
```

## Frontend TypeScript Types

```typescript
// types/photo.ts
export interface Photo {
  id: number;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  dateTaken?: string;
  dateImported: string;
  width?: number;
  height?: number;
  aiDescription?: string;
  aiConfidence?: number;
  tags: Tag[];
  albumId?: number;
  metadata: Record<string, string>;
  thumbnailUrl?: string;
}

export interface Tag {
  id: number;
  name: string;
  aiGenerated: boolean;
  confidenceScore?: number;
}

export interface Album {
  id: number;
  name: string;
  description?: string;
  coverPhotoId?: number;
  createdAt: string;
  updatedAt: string;
  photoCount?: number;
  photos?: Photo[];
}

export interface PhotoUploadRequest {
  file: File;
  albumId?: number;
}

export interface PhotoUpdateRequest {
  fileName?: string;
  dateTaken?: string;
  albumId?: number;
}

export interface SearchRequest {
  query: string;
  tag?: string;
  startDate?: string;
  endDate?: string;
}
```

## Storage Structure

### File System Layout

```
photo-manager-data/
├── photos/
│   ├── 2024/
│   │   ├── 01/
│   │   │   ├── original/
│   │   │   └── thumbnails/
│   │   └── 02/
│   └── 2025/
│       └── 01/
├── database/
│   └── photo-manager.db
└── config/
    └── application.properties
```

This data model provides a comprehensive foundation for the Photo Manager application, supporting all the features specified in the requirements while maintaining local storage and privacy standards.