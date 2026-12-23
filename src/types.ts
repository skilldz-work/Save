export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  checklist: ChecklistItem[];
  folderId: string | null;
  isPinned: boolean;
  isArchived: boolean;
  isTrashed: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Folder {
  id: string;
  name: string;
  createdAt: number;
}

export type SmartView = 'all' | 'pinned' | 'tasks' | 'archived' | 'trash';

export type SortOption = 'updated_desc' | 'created_desc' | 'title_asc';

export type ListLayout = 'list' | 'grid';

export interface NotesBackup {
  version: number;
  exportedAt: number;
  folders: Folder[];
  notes: Note[];
}

export type ToastType = 'info' | 'success' | 'error';

export interface ToastMessage {
  id: string;
  text: string;
  type: ToastType;
}
