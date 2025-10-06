// Task related types
export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  due_date: string | false;
  tag: Label[];
  created_at: string;
}

export type TaskStatus = 'pending' | 'complete';

export interface Label {
  id: number;
  content: string;
  color: string;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  status?: TaskStatus;
  due_date?: string | false;
  tag?: Label[];
  created_at?: string;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: TaskStatus;
  due_date?: string | false;
  tag?: Label[];
  created_at?: string;
}
