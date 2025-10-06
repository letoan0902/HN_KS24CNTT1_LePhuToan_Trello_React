import type { Board } from './board';

export interface User {
  id: number;
  username: string;
  email: string;
  password: string;
  created_at: string;
  boards: Board[];
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterCredentials {
  email: string;
  username: string;
  password: string;
}
