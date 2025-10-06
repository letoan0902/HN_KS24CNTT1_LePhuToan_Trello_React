import type { List } from './list';

export interface Board {
  id: number;
  title: string;
  description: boolean;
  backdrop?: string;
  color?: string;
  is_starred: boolean;
  is_closed: boolean;
  created_at: string;
  lists: List[];
}

export interface CreateBoardData {
  title: string;
  backdrop?: string;
  color?: string;
}

export type ViewType = 'all' | 'starred' | 'closed';
