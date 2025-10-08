import { Album } from '../types/album';
import { Photo } from '../types/photo';
import { formatMonthYear, parseDate, getYearMonthName } from './dateUtils';

export const getFileExtension = (filename: string): string => {
  return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
};

export const isImageFile = (filename: string): boolean => {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'tiff', 'webp'];
  const ext = getFileExtension(filename).toLowerCase();
  return imageExtensions.includes(ext);
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const sanitizeFilename = (filename: string): string => {
  return filename.replace(/[^a-z0-9.-]/gi, '_');
};

export const generateThumbnailPath = (originalPath: string): string => {
  const dir = originalPath.substring(0, originalPath.lastIndexOf('/'));
  const filename = originalPath.substring(originalPath.lastIndexOf('/') + 1);
  const nameWithoutExt = filename.substring(0, filename.lastIndexOf('.'));
  const ext = getFileExtension(filename);

  return `${dir}/.thumbnails/${nameWithoutExt}_thumb.${ext}`;
};

export const generateAlbumName = (date: Date): string => {
  return formatMonthYear(date);
};

export const generateAlbumId = (date: Date): string => {
  return `album_${formatMonthYear(date)}`;
};

export const groupPhotosByMonth = (photos: Photo[]): Album[] => {
  const grouped = new Map<string, Photo[]>();

  photos.forEach(photo => {
    if (photo.takenAt) {
      const albumKey = formatMonthYear(photo.takenAt);
      if (!grouped.has(albumKey)) {
        grouped.set(albumKey, []);
      }
      grouped.get(albumKey)?.push(photo);
    }
  });

  return Array.from(grouped.entries()).map(([date, photos], index) => ({
    id: generateAlbumId(parseDate(date)),
    name: getYearMonthName(date),
    date,
    photoCount: photos.length,
    coverPhoto: photos[0]?.path,
    order: index,
    createdAt: new Date(),
    updatedAt: new Date()
  }));
};

export const sortAlbumsByOrder = (albums: Album[]): Album[] => {
  return [...albums].sort((a, b) => a.order - b.order);
};

export const sortPhotosByDate = (photos: Photo[]): Photo[] => {
  return [...photos].sort((a, b) => {
    const dateA = a.takenAt || a.createdAt;
    const dateB = b.takenAt || b.createdAt;
    return dateB.getTime() - dateA.getTime();
  });
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
};

export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};