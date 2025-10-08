import api from './api';
import { Photo, PhotoUploadRequest, PhotoUpdateRequest, SearchRequest, ApiResponse, PaginatedResponse } from '@/types/photo';

export class PhotoService {
  // Get all photos with pagination
  static async getPhotos(
    page = 0,
    size = 50,
    sortBy = 'dateImported',
    direction = 'desc'
  ): Promise<PaginatedResponse<Photo>> {
    const response = await api.get<ApiResponse<PaginatedResponse<Photo>>>('/photos', {
      params: { page, size, sortBy, direction },
    });
    return response.data.data;
  }

  // Get photo by ID
  static async getPhotoById(id: number): Promise<Photo> {
    const response = await api.get<ApiResponse<Photo>>(`/photos/${id}`);
    return response.data.data;
  }

  // Upload photo
  static async uploadPhoto(file: File, albumId?: number): Promise<Photo> {
    const formData = new FormData();
    formData.append('file', file);
    if (albumId) {
      formData.append('albumId', albumId.toString());
    }

    const response = await api.post<ApiResponse<Photo>>('/photos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  }

  // Update photo metadata
  static async updatePhoto(id: number, request: PhotoUpdateRequest): Promise<Photo> {
    const response = await api.put<ApiResponse<Photo>>(`/photos/${id}`, request);
    return response.data.data;
  }

  // Delete photo
  static async deletePhoto(id: number): Promise<void> {
    await api.delete(`/photos/${id}`);
  }

  // Analyze photo with AI
  static async analyzePhoto(id: number): Promise<Photo> {
    const response = await api.post<ApiResponse<Photo>>(`/photos/${id}/analyze`);
    return response.data.data;
  }

  // Search photos
  static async searchPhotos(request: SearchRequest): Promise<PaginatedResponse<Photo>> {
    const response = await api.get<ApiResponse<PaginatedResponse<Photo>>>('/photos/search', {
      params: request,
    });
    return response.data.data;
  }

  // Get photo thumbnail
  static async getPhotoThumbnail(id: number): Promise<Blob> {
    const response = await api.get(`/photos/${id}/thumbnail`, {
      responseType: 'blob',
    });
    return response.data;
  }

  // Download photo
  static async downloadPhoto(id: number): Promise<Blob> {
    const response = await api.get(`/photos/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  }

  // Get photo by file hash (for duplicate detection)
  static async getPhotoByHash(fileHash: string): Promise<Photo | null> {
    try {
      const response = await api.get<ApiResponse<Photo>>(`/photos/hash/${fileHash}`);
      return response.data.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }
}