// Export all types from a single file for easy importing
export * from './auth';
export * from './board';
export * from './task';
export * from './list';
export * from './modal';

// Common utility types
export type ID = number;
export type Timestamp = string;
export type Color = string;

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
}

// Redux State types
export interface RootState {
  auth: AuthState;
  board: BoardState;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface BoardState {
  boards: Board[];
  currentView: ViewType;
  selectedBoardId: number | null;
  isLoading: boolean;
  error: string | null;
}

// Re-export specific types that are commonly used
export type { User, LoginCredentials, RegisterCredentials } from './auth';
export type { Board, CreateBoardData, ViewType } from './board';
export type { Task, TaskStatus, Label, CreateTaskData, UpdateTaskData } from './task';
export type { List, CreateListData, UpdateListData } from './list';
export type { 
  ModalState, 
  FilterState, 
  MoveState, 
  LabelState, 
  DateState, 
  TaskDetailState, 
  ListEditState, 
  ToastState,
  ConfirmType,
  LabelMode 
} from './modal';
