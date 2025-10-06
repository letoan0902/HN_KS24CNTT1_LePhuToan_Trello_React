import axios from 'axios';
import type { User, LoginCredentials, RegisterCredentials } from '../types/auth';

const API_BASE_URL = 'http://localhost:3000';

export const authApi = {
  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const response = await axios.get(`${API_BASE_URL}/users?email=${encodeURIComponent(email)}`);
      const users = response.data;
      return users.length > 0 ? users[0] : null;
    } catch (error) {
      return null;
    }
  },

  async getUserById(id: number): Promise<User | null> {
    try {
      const response = await axios.get(`${API_BASE_URL}/users/${id}`);
      return response.data;
    } catch (error) {
      return null;
    }
  },

  async login(credentials: LoginCredentials): Promise<User> {
    const user = await this.getUserByEmail(credentials.email);
    
    if (!user) {
      throw new Error('Email không tồn tại');
    }
    
    if (user.password !== credentials.password) {
      throw new Error('Sai mật khẩu');
    }
    
    return user;
  },

  async register(credentials: RegisterCredentials): Promise<User> {
    const existingUser = await this.getUserByEmail(credentials.email);
    if (existingUser) {
      throw new Error('Email đã tồn tại');
    }

    const response = await axios.get(`${API_BASE_URL}/users?username=${encodeURIComponent(credentials.username)}`);
    if (response.data.length > 0) {
      throw new Error('Username đã tồn tại');
    }

    const newUser = {
      id: Date.now(),
      username: credentials.username,
      email: credentials.email,
      password: credentials.password,
      created_at: new Date().toISOString(),
      boards: []
    };

    const createResponse = await axios.post(`${API_BASE_URL}/users`, newUser);
    return createResponse.data;
  }
};
