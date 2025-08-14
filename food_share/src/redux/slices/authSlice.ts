import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User, LoginCredentials } from '../../types';
import authService from '../../services/authService';
import { AuthResponse, RegisterData } from '../../types/auth';
import userService from '../../services/userService';
import { 
  persistAuthData, 
  clearAuthData, 
  updateStoredUserData, 
  updateStoredTokens,
  loadAuthData 
} from '../../utils/authPersistence';

// Local AuthState interface
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Initial state - ensure user starts as not authenticated
const initialState: AuthState = {
  user: null,
  token: null,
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
      
      // Persist auth data to AsyncStorage
      await persistAuthData(response.user, response.accessToken, response.refreshToken);
      
      return {
        user: response.user,
        token: response.accessToken,
        refreshToken: response.refreshToken,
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
      
      // Persist auth data to AsyncStorage
      await persistAuthData(response.user, response.accessToken, response.refreshToken);
      
      return {
        user: response.user,
        token: response.accessToken,
        refreshToken: response.refreshToken,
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
      console.log('🔐 Redux logoutUser - server and local logout');
      return true;
    } catch (error: any) {
      return rejectWithValue('Logout failed');
    }
  }
);

export const refreshToken = createAsyncThunk(
  'auth/refreshToken',
  async (refreshToken: string, { rejectWithValue }) => {
    try {
      const response: AuthResponse = await authService.refreshToken({ refreshToken });
      
      // Update stored tokens
      await updateStoredTokens(response.accessToken, response.refreshToken);
      
      return {
        user: response.user,
        token: response.accessToken,
        refreshToken: response.refreshToken,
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
      
      // Update stored user data
      await updateStoredUserData(user);
      
      return user;
    } catch (error: any) {
      return rejectWithValue('Failed to get current user');
    }
  }
);

// New thunk to restore auth state from storage
export const restoreAuthState = createAsyncThunk(
  'auth/restoreAuthState',
  async (_, { rejectWithValue }) => {
    try {
      const authData = await loadAuthData();
      
      if (!authData) {
        return rejectWithValue('No stored auth data found');
      }
      
      // If we have tokens but no user data, try to fetch user from server
      if (authData.token && authData.refreshToken && !authData.user) {
        console.log('🔄 Tokens found but user data missing, fetching user from server...');
        try {
          const user = await userService.getCurrentUser();
          console.log('✅ User data fetched from server successfully');
          
          // Update stored user data
          await updateStoredUserData(user);
          
          return {
            user,
            token: authData.token,
            refreshToken: authData.refreshToken,
          };
        } catch (userFetchError) {
          console.error('❌ Failed to fetch user data from server:', userFetchError);
          // If we can't fetch user data, clear everything
          await clearAuthData();
          return rejectWithValue('Failed to fetch user data');
        }
      }
      
      // Validate token with server (optional but recommended)
      try {
        await userService.getCurrentUser();
        console.log('✅ Stored token validated with server');
      } catch (error) {
        console.log('⚠️ Stored token is invalid, clearing auth state');
        await clearAuthData();
        return rejectWithValue('Stored token is invalid');
      }
      
      return authData;
    } catch (error: any) {
      return rejectWithValue('Failed to restore auth state');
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
        state.token = action.payload.token;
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
        state.isAuthenticated = false;
        state.error = null;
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
        state.token = action.payload.token;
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

    // Restore Auth State
    builder
      .addCase(restoreAuthState.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(restoreAuthState.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(restoreAuthState.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        // Don't set isAuthenticated to false here as it might be a network error
      });
  },
});

// Export actions
export const { clearError, setUser, updateUser, setToken, resetAuth } = authSlice.actions;

// Export reducer
export default authSlice.reducer; 