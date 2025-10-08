export const SUPPORTED_IMAGE_FORMATS = [
  'jpg',
  'jpeg',
  'png',
  'gif',
  'bmp',
  'tiff',
  'webp'
] as const;

export const THUMBNAIL_SIZE = {
  SMALL: { width: 100, height: 100 },
  MEDIUM: { width: 200, height: 200 },
  LARGE: { width: 400, height: 400 }
} as const;

export const GRID_LAYOUT = {
  MIN_WIDTH: 150,
  MAX_WIDTH: 300,
  GAP: 16,
  PADDING: 16
} as const;

export const DRAG_PREVIEW = {
  OFFSET_X: -20,
  OFFSET_Y: -20,
  OPACITY: 0.8
} as const;

export const ANIMATION = {
  DURATION: 300,
  EASING: 'cubic-bezier(0.4, 0, 0.2, 1)'
} as const;

export const SEARCH = {
  DEBOUNCE_DELAY: 300,
  MIN_SEARCH_LENGTH: 2,
  MAX_RESULTS: 50
} as const;

export const FILE_OPERATIONS = {
  MAX_BATCH_SIZE: 100,
  CHUNK_SIZE: 1024 * 1024 * 5 // 5MB chunks
} as const;

export const UI = {
  HEADER_HEIGHT: 64,
  SIDEBAR_WIDTH: 240,
  FOOTER_HEIGHT: 48,
  DEFAULT_PADDING: 16,
  BORDER_RADIUS: 8,
  BOX_SHADOW: '0 2px 8px rgba(0, 0, 0, 0.1)'
} as const;

export const COLORS = {
  PRIMARY: '#2563eb',
  SECONDARY: '#64748b',
  SUCCESS: '#22c55e',
  WARNING: '#f59e0b',
  ERROR: '#ef4444',
  BACKGROUND: '#f8fafc',
  SURFACE: '#ffffff',
  TEXT_PRIMARY: '#1e293b',
  TEXT_SECONDARY: '#64748b',
  BORDER: '#e2e8f0'
} as const;