export interface Album {
  id: string;
  name: string;
  date: string; // YYYY-MM
  photoCount: number;
  coverPhoto?: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AlbumFormData {
  name: string;
  date: string;
}