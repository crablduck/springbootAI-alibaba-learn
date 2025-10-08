import { useState, useEffect } from 'react';
import { Photo } from '../types';

export const usePhotos = (albumId?: string | null) => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (albumId) {
      loadPhotos(albumId);
    } else {
      setPhotos([]);
    }
  }, [albumId]);

  const loadPhotos = async (targetAlbumId: string) => {
    try {
      setLoading(true);
      // TODO: 实现从数据库加载照片的逻辑
      // 临时模拟数据
      const mockPhotos: Photo[] = Array.from({ length: 50 }, (_, index) => ({
        id: `${targetAlbumId}-${index + 1}`,
        name: `照片_${index + 1}.jpg`,
        path: `/path/to/photos/${targetAlbumId}/photo_${index + 1}.jpg`,
        albumId: targetAlbumId,
        size: Math.floor(Math.random() * 5000000) + 1000000, // 1-6MB
        dimensions: {
          width: Math.floor(Math.random() * 2000) + 1000,
          height: Math.floor(Math.random() * 2000) + 1000,
        },
        takenAt: new Date(2024, 0, Math.floor(Math.random() * 30) + 1),
        thumbnail: `/path/to/thumbnails/${targetAlbumId}/thumb_${index + 1}.jpg`,
        tags: ['风景', '旅行', '家人'],
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      setPhotos(mockPhotos);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load photos');
    } finally {
      setLoading(false);
    }
  };

  const addPhoto = async (photoData: Omit<Photo, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      // TODO: 实现添加照片的逻辑
      const newPhoto: Photo = {
        ...photoData,
        id: Date.now().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setPhotos(prev => [...prev, newPhoto]);
      return newPhoto;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add photo');
      throw err;
    }
  };

  const deletePhoto = async (photoId: string) => {
    try {
      // TODO: 实现删除照片的逻辑
      setPhotos(prev => prev.filter(photo => photo.id !== photoId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete photo');
      throw err;
    }
  };

  const movePhoto = async (photoId: string, targetAlbumId: string) => {
    try {
      // TODO: 实现移动照片的逻辑
      setPhotos(prev =>
        prev.map(photo =>
          photo.id === photoId
            ? { ...photo, albumId: targetAlbumId, updatedAt: new Date() }
            : photo
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to move photo');
      throw err;
    }
  };

  return {
    photos,
    loading,
    error,
    addPhoto,
    deletePhoto,
    movePhoto,
    refresh: () => albumId && loadPhotos(albumId),
  };
};