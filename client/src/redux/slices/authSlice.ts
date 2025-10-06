import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../apis/auth.api';
import type { User, LoginCredentials, RegisterCredentials } from '../../types/auth';
import { checkData } from '../../utils/validation';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const checkEmail = checkData(credentials.email.trim(), 'email');
      const checkPassword = checkData(credentials.password, 'password');
      
      if (checkEmail !== 'valid') {
        return rejectWithValue(checkEmail);
      }
      
      if (checkPassword !== 'valid') {
        return rejectWithValue(checkPassword);
      }

      // Sử dụng API để lấy user theo email
      const user = await authApi.getUserByEmail(credentials.email.trim());
      
      if (!user) {
        return rejectWithValue('Email không tồn tại');
      }
      
      // Validate password
      if (user.password !== credentials.password) {
        return rejectWithValue('Sai mật khẩu');
      }
      
      // Chỉ lưu vào localStorage nếu rememberMe = true
      if (credentials.rememberMe) {
        localStorage.setItem('user', JSON.stringify(user));
      }
      
      return user;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Có lỗi xảy ra');
    }
  }
);

export const loadUserFromStorage = createAsyncThunk(
  'auth/loadUserFromStorage',
  async () => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      // Only return basic user info for authentication
      // Boards will be loaded separately from database
      return {
        id: user.id,
        username: user.username,
        email: user.email,
        password: user.password,
        created_at: user.created_at,
        boards: [] // Always empty, will be loaded from database
      };
    }
    return null;
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (credentials: RegisterCredentials, { rejectWithValue }) => {
    try {
      const checkEmail = checkData(credentials.email.trim(), 'email');
      const checkPassword = checkData(credentials.password, 'password');
      const checkUsername = checkData(credentials.username.trim(), 'username');
      
      if (checkEmail !== 'valid') {
        return rejectWithValue(checkEmail);
      }
      
      if (checkPassword !== 'valid') {
        return rejectWithValue(checkPassword);
      }

      if (checkUsername !== 'valid') {
        return rejectWithValue(checkUsername);
      }

      const user = await authApi.register(credentials);
      return user;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Có lỗi xảy ra');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async () => {
    localStorage.removeItem('user');
    return null;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(loadUserFromStorage.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
      })
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
