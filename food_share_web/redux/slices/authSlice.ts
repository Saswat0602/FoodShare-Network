import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, User, LoginCredentials } from '../../types';
import authService from '../../services/authService';
import { AuthResponse, RegisterData } from '../../types/auth';
import { getErrorMessage } from '../../utils/errorUtils';

// Initial state - ensure user starts as not authenticated
const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

// Async thunks
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const response: AuthResponse = await authService.login(credentials);
      
      // Store only refresh token in localStorage
      localStorage.setItem('refreshToken', response.refreshToken);
      
      return {
        user: response.user,
        token: response.accessToken,
        refreshToken: response.refreshToken,
      };
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Login failed'));
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData: RegisterData, { rejectWithValue }) => {
    try {
      const response: AuthResponse = await authService.register(userData);
      
      // Store only refresh token in localStorage
      localStorage.setItem('refreshToken', response.refreshToken);
      
      return {
        user: response.user,
        token: response.accessToken,
        refreshToken: response.refreshToken,
      };
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Registration failed'));
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      // Just clear tokens locally - no need to call server
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('accessToken');
      return true;
    } catch (error: unknown) {
      // Even if there's an error, we should still clear tokens
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('accessToken');
      return true;
    }
  }
);

export const refreshToken = createAsyncThunk(
  'auth/refreshToken',
  async (refreshToken: string, { rejectWithValue }) => {
    try {
      const response: AuthResponse = await authService.refreshToken({ refreshToken });
      
      // Store new refresh token in localStorage
      localStorage.setItem('refreshToken', response.refreshToken);
      
      return {
        user: response.user,
        token: response.accessToken,
        refreshToken: response.refreshToken,
      };
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Token refresh failed'));
    }
  }
);

export const getCurrentUser = createAsyncThunk(
  'auth/getCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const user = await authService.getCurrentUser();
      return user;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to get current user'));
    }
  }
);

export const fetchUserWithToken = createAsyncThunk(
  'auth/fetchUserWithToken',
  async (refreshToken: string, { rejectWithValue }) => {
    try {
      const response: AuthResponse = await authService.fetchUser({ refreshToken });
      
      // Store new refresh token in localStorage
      localStorage.setItem('refreshToken', response.refreshToken);
      
      return {
        user: response.user,
        token: response.accessToken,
        refreshToken: response.refreshToken,
      };
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch user data'));
    }
  }
);

export const restoreAuthState = createAsyncThunk(
  'auth/restoreAuthState',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        const result = await dispatch(fetchUserWithToken(refreshToken));
        if (fetchUserWithToken.fulfilled.match(result)) {
          return result.payload;
        }
      }
      return null;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to restore auth state'));
    }
  }
);

// Auth slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
    },
    // Add a reset action to clear authentication state
    resetAuth: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.error = null;
      state.isLoading = false;
      // Clear localStorage
      localStorage.removeItem('refreshToken');
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Register
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Logout
    builder
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        // Even if logout fails, clear the state
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        state.error = null;
      });

    // Refresh Token
    builder
      .addCase(refreshToken.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(refreshToken.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get Current User
    builder
      .addCase(getCurrentUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(getCurrentUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch User with Token
    builder
      .addCase(fetchUserWithToken.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserWithToken.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(fetchUserWithToken.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Restore Auth State
    builder
      .addCase(restoreAuthState.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(restoreAuthState.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.refreshToken = action.payload.refreshToken;
          state.isAuthenticated = true;
        }
        state.error = null;
      })
      .addCase(restoreAuthState.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const { clearError, setUser, updateUser, setToken, resetAuth } = authSlice.actions;

// Export reducer
export default authSlice.reducer; 