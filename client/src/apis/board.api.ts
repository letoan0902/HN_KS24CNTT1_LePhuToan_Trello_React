import axios from 'axios';
import type { Board, CreateBoardData } from '../types/board';
import type { User } from '../types/auth';

const API_BASE_URL = 'http://localhost:3000';

export const boardApi = {
  // Get all boards for a user using json-server query
  async getBoardsByUserId(userId: number): Promise<Board[]> {
    try {
      // Use json-server query to get user with boards
      const response = await axios.get(`${API_BASE_URL}/users/${userId}`);
      return response.data.boards || [];
    } catch (error) {
      console.error('Error fetching boards:', error);
      return [];
    }
  },

  // Get user with boards using json-server query
  async getUserWithBoards(userId: number): Promise<{ user: Pick<User, 'id' | 'username' | 'email' | 'created_at'>; boards: Board[] }> {
    try {
      const response = await axios.get(`${API_BASE_URL}/users/${userId}`);
      const user: User = response.data;
      return {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          created_at: user.created_at
        },
        boards: user.boards || []
      };
    } catch (error) {
      console.error('Error fetching user with boards:', error);
      throw error;
    }
  },

  // Create a new board
  async createBoard(userId: number, boardData: CreateBoardData): Promise<Board> {
    try {
      // First get the user to add board to their boards array
      const userResponse = await axios.get(`${API_BASE_URL}/users/${userId}`);
      const user = userResponse.data;
      
      const newBoard: Board = {
        id: Date.now(), // Simple ID generation
        title: boardData.title,
        description: false,
        backdrop: boardData.backdrop,
        color: boardData.color,
        is_starred: false,
        is_closed: false,
        created_at: new Date().toISOString(),
        lists: [],
      };

      // Add board to user's boards array
      user.boards.push(newBoard);
      
      // Update user in database
      await axios.put(`${API_BASE_URL}/users/${userId}`, user);
      
      return newBoard;
    } catch (error) {
      console.error('Error creating board:', error);
      throw error;
    }
  },

  // Update a board
  async updateBoard(userId: number, boardId: number, boardData: Partial<Board>): Promise<Board> {
    try {
      const userResponse = await axios.get(`${API_BASE_URL}/users/${userId}`);
      const user = userResponse.data;
      
      const boardIndex = user.boards.findIndex((board: Board) => board.id === boardId);
      if (boardIndex === -1) {
        throw new Error('Board not found');
      }

      // Update board data
      user.boards[boardIndex] = { ...user.boards[boardIndex], ...boardData };
      
      // Update user in database
      await axios.put(`${API_BASE_URL}/users/${userId}`, user);
      
      return user.boards[boardIndex];
    } catch (error) {
      console.error('Error updating board:', error);
      throw error;
    }
  },

  // Delete a board
  async deleteBoard(userId: number, boardId: number): Promise<void> {
    try {
      const userResponse = await axios.get(`${API_BASE_URL}/users/${userId}`);
      const user = userResponse.data;
      
      user.boards = user.boards.filter((board: Board) => board.id !== boardId);
      
      // Update user in database
      await axios.put(`${API_BASE_URL}/users/${userId}`, user);
    } catch (error) {
      console.error('Error deleting board:', error);
      throw error;
    }
  },

  // Toggle starred status
  async toggleStarred(userId: number, boardId: number): Promise<Board> {
    try {
      const userResponse = await axios.get(`${API_BASE_URL}/users/${userId}`);
      const user = userResponse.data;
      
      const boardIndex = user.boards.findIndex((board: Board) => board.id === boardId);
      if (boardIndex === -1) {
        throw new Error('Board not found');
      }

      user.boards[boardIndex].is_starred = !user.boards[boardIndex].is_starred;
      
      await axios.put(`${API_BASE_URL}/users/${userId}`, user);
      
      return user.boards[boardIndex];
    } catch (error) {
      console.error('Error toggling starred:', error);
      throw error;
    }
  },

  // Toggle closed status
  async toggleClosed(userId: number, boardId: number): Promise<Board> {
    try {
      const userResponse = await axios.get(`${API_BASE_URL}/users/${userId}`);
      const user = userResponse.data;
      
      const boardIndex = user.boards.findIndex((board: Board) => board.id === boardId);
      if (boardIndex === -1) {
        throw new Error('Board not found');
      }

      user.boards[boardIndex].is_closed = !user.boards[boardIndex].is_closed;
      
      await axios.put(`${API_BASE_URL}/users/${userId}`, user);
      
      return user.boards[boardIndex];
    } catch (error) {
      console.error('Error toggling closed:', error);
      throw error;
    }
  },
};
