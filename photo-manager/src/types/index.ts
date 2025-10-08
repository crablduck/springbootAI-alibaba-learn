export * from './album';
export * from './photo';

export interface AppState {
  isLoading: boolean;
  error: string | null;
}

export interface DragItem {
  type: 'album' | 'photo';
  id: string;
  index: number;
}

export interface DropResult {
  dropEffect: 'move' | 'copy';
  targetId: string;
}