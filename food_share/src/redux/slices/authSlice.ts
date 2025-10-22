import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User, LoginCredentials } from '../../types';
import authService from '../../services/authService';
import { AuthResponse, RegisterData } from '../../types/auth';
import userService from '../../services/userService';
import { 
  storeAuthData, 
  clearAuthData, 
  updateUserData, 
  updateTokens,
  getAuthData 
} from '../../utils/secureTokenStorage';

// Local AuthState interface - NO TOKEN STORAGE IN REDUX
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Initial state - ensure user starts as not authenticated
const initialState: AuthState = {
  user: null,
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
      
      // Store auth data securely (NO REDUX STORAGE)
      await storeAuthData(response.user, response.accessToken, response.refreshToken);
      
      return {
        user: response.user,
        // Tokens are NOT stored in Redux - only in secure storage
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData: RegisterData, { rejectWithValue }) => {
    try {
      const response: AuthResponse = await authService.register(userData);
      
      // Store auth data securely (NO REDUX STORAGE)
      await storeAuthData(response.user, response.accessToken, response.refreshToken);
      
      return {
        user: response.user,
        // Tokens are NOT stored in Redux - only in secure storage
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Registration failed');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
      // Clear all auth data from secure storage
      await clearAuthData();
      return true;
    } catch (error: any) {
      // Even if logout fails, clear local data
      await clearAuthData();
      return rejectWithValue('Logout failed');
    }
  }
);

export const refreshToken = createAsyncThunk(
  'auth/refreshToken',
  async (_, { rejectWithValue }) => {
    try {
      // Get refresh token from secure storage
      const { getRefreshToken } = await import('../../utils/secureTokenStorage');
      const storedRefreshToken = await getRefreshToken();
      
      if (!storedRefreshToken) {
        throw new Error('No refresh token available');
      }
      
      const response: AuthResponse = await authService.refreshToken({ refreshToken: storedRefreshToken });
      
      // Update stored tokens securely (NO REDUX STORAGE)
      await updateTokens(response.accessToken, response.refreshToken);
      
      return {
        user: response.user,
        // Tokens are NOT stored in Redux - only in secure storage
      };
    } catch (error: any) {
      return rejectWithValue('Token refresh failed');
    }
  }
);

export const getCurrentUser = createAsyncThunk(
  'auth/getCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const user = await userService.getCurrentUser();
      
      // Update stored user data securely
      await updateUserData(user);
      
      return user;
    } catch (error: any) {
      return rejectWithValue('Failed to get current user');
    }
  }
);

// New thunk to restore auth state from secure storage
export const restoreAuthState = createAsyncThunk(
  'auth/restoreAuthState',
  async (_, { rejectWithValue }) => {
    try {
      const authData = await getAuthData();
      
      if (!authData) {
        // No stored auth data - that's okay, user can browse without auth
        return {
          user: null,
        };
      }
      
      // If we have tokens but no user data, try to fetch user from server
      if (authData.accessToken && authData.refreshToken && !authData.user) {
        try {
          const user = await userService.getCurrentUser();
          
          // Update stored user data securely
          await updateUserData(user);
          
          return {
            user,
            // Tokens are NOT stored in Redux - only in secure storage
          };
        } catch (userFetchError) {
          // If we can't fetch user data, clear everything
          await clearAuthData();
          return {
            user: null,
          };
        }
      }
      
      // Validate token with server (optional but recommended)
      try {
        await userService.getCurrentUser();
      } catch (error) {
        await clearAuthData();
        return {
          user: null,
        };
      }
      
      return {
        user: authData.user,
        // Tokens are NOT stored in Redux - only in secure storage
      };
    } catch (error: any) {
      // Don't reject - just return null user so app can continue
      return {
        user: null,
      };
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
    // Add a reset action to clear authentication state
    resetAuth: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
      state.isLoading = false;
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
        state.isAuthenticated = true;
        state.error = null;
        // Tokens are NOT stored in Redux - only in secure storage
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
        state.isAuthenticated = true;
        state.error = null;
        // Tokens are NOT stored in Redux - only in secure storage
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
        state.isAuthenticated = false;
        state.error = null;
        // Tokens are cleared from secure storage, not Redux
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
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
        state.isAuthenticated = true;
        state.error = null;
        // Tokens are NOT stored in Redux - only in secure storage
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

    // Restore Auth State
    builder
      .addCase(restoreAuthState.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(restoreAuthState.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.isAuthenticated = !!action.payload.user; // Only authenticated if user exists
        state.error = null;
        // Tokens are NOT stored in Redux - only in secure storage
      })
      .addCase(restoreAuthState.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        // Don't set isAuthenticated to false here as it might be a network error
      });
  },
});

// Export actions
export const { clearError, setUser, updateUser, resetAuth } = authSlice.actions;

// Export reducer
export default authSlice.reducer; 