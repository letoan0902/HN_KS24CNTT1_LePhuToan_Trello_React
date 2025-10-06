import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { Board, CreateBoardData, ViewType } from '../../types/board';
import { boardApi } from '../../apis/board.api';

interface BoardState {
  boards: Board[];
  currentView: ViewType;
  selectedBoardId: number | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: BoardState = {
  boards: [],
  currentView: 'all',
  selectedBoardId: null,
  isLoading: false,
  error: null,
};

// Async thunks
const loadBoards = createAsyncThunk(
  'board/loadBoards',
  async (userId: number) => {
    console.log('Loading boards for user:', userId);
    const boards = await boardApi.getBoardsByUserId(userId);
    console.log('Loaded boards:', boards);
    return boards;
  }
);

const createBoard = createAsyncThunk(
  'board/createBoard',
  async ({ userId, boardData }: { userId: number; boardData: CreateBoardData }) => {
    return await boardApi.createBoard(userId, boardData);
  }
);

const updateBoard = createAsyncThunk(
  'board/updateBoard',
  async ({ userId, boardId, boardData }: { userId: number; boardId: number; boardData: Partial<Board> }) => {
    return await boardApi.updateBoard(userId, boardId, boardData);
  }
);

const deleteBoard = createAsyncThunk(
  'board/deleteBoard',
  async ({ userId, boardId }: { userId: number; boardId: number }) => {
    await boardApi.deleteBoard(userId, boardId);
    return boardId;
  }
);

const toggleStarredAsync = createAsyncThunk(
  'board/toggleStarredAsync',
  async ({ userId, boardId }: { userId: number; boardId: number }) => {
    return await boardApi.toggleStarred(userId, boardId);
  }
);

const toggleClosedAsync = createAsyncThunk(
  'board/toggleClosedAsync',
  async ({ userId, boardId }: { userId: number; boardId: number }) => {
    return await boardApi.toggleClosed(userId, boardId);
  }
);

const boardSlice = createSlice({
  name: 'board',
  initialState,
  reducers: {
    setCurrentView: (state, action: PayloadAction<ViewType>) => {
      state.currentView = action.payload;
    },
    setSelectedBoardId: (state, action: PayloadAction<number | null>) => {
      state.selectedBoardId = action.payload;
    },
    toggleStarred: (state, action: PayloadAction<number>) => {
      const board = state.boards.find(board => board.id === action.payload);
      if (board) {
        board.is_starred = !board.is_starred;
      }
    },
    toggleClosed: (state, action: PayloadAction<number>) => {
      const board = state.boards.find(board => board.id === action.payload);
      if (board) {
        board.is_closed = !board.is_closed;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadBoards.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadBoards.fulfilled, (state, action) => {
        state.isLoading = false;
        state.boards = action.payload;
      })
      .addCase(loadBoards.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to load boards';
      })
      .addCase(createBoard.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createBoard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.boards.push(action.payload);
      })
      .addCase(createBoard.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to create board';
      })
      .addCase(updateBoard.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateBoard.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.boards.findIndex(board => board.id === action.payload.id);
        if (index !== -1) {
          state.boards[index] = action.payload;
        }
      })
      .addCase(updateBoard.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to update board';
      })
      .addCase(deleteBoard.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteBoard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.boards = state.boards.filter(board => board.id !== action.payload);
      })
      .addCase(deleteBoard.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to delete board';
      })
      .addCase(toggleStarredAsync.fulfilled, (state, action) => {
        const index = state.boards.findIndex(board => board.id === action.payload.id);
        if (index !== -1) {
          state.boards[index] = action.payload;
        }
      })
      .addCase(toggleClosedAsync.fulfilled, (state, action) => {
        const index = state.boards.findIndex(board => board.id === action.payload.id);
        if (index !== -1) {
          state.boards[index] = action.payload;
        }
      });
  },
});

export const { 
  setCurrentView, 
  setSelectedBoardId, 
  toggleStarred, 
  toggleClosed, 
  clearError 
} = boardSlice.actions;

// Export async thunks
export { 
  loadBoards, 
  createBoard, 
  updateBoard, 
  deleteBoard, 
  toggleStarredAsync, 
  toggleClosedAsync 
};

export default boardSlice.reducer;
