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
  albumId?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}