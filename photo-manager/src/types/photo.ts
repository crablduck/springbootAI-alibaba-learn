export interface Photo {
  id: string;
  name: string;
  path: string;
  albumId: string;
  size: number;
  dimensions: { width: number; height: number };
  takenAt?: Date;
  thumbnail?: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PhotoFormData {
  name: string;
  albumId: string;
  tags?: string[];
}

export interface PhotoSearchResult {
  photo: Photo;
  score: number;
  matchedFields: string[];
}