// List related types
// List related types
import type { Task } from './task';

export interface List {
  id: number;
  title: string;
  created_at: string;
  tasks: Task[];
}

export interface CreateListData {
  title: string;
  created_at?: string;
  tasks?: Task[];
}

export interface UpdateListData {
  title?: string;
  created_at?: string;
  tasks?: Task[];
}
