import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User, UserPreferences, NotificationPreferences } from '../../types';
import { dummyUsers } from '../../data/users';

// State interface
interface ProfileState {
  profile: User | null;
  preferences: UserPreferences;
  isVerified: boolean;
  isLoading: boolean;
  error: string | null;
}

// Initial state
const initialState: ProfileState = {
  profile: null,
  preferences: {
    notifications: {
      push: true,
      email: true,
      sms: false,
      newDonations: true,
      pickupUpdates: true,
      ratings: true,
      verificationApproved: true,
      verificationRejected: false,
    },
    serviceRadius: 10, // miles
    foodCategories: ['fruits', 'vegetables', 'dairy', 'bread'],
  },
  isVerified: false,
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchProfile = createAsyncThunk(
  'profile/fetchProfile',
  async (userId: string, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      const user = dummyUsers.find(u => u.id === userId);
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch profile');
    }
  }
);

export const updateProfile = createAsyncThunk(
  'profile/updateProfile',
  async ({ userId, updates }: { userId: string; updates: Partial<User> }, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const user = dummyUsers.find(u => u.id === userId);
      if (!user) {
        throw new Error('User not found');
      }
      
      const updatedUser = { ...user, ...updates, updatedAt: new Date().toISOString() };
      return updatedUser;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update profile');
    }
  }
);

export const updatePreferences = createAsyncThunk(
  'profile/updatePreferences',
  async (preferences: UserPreferences, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 600));
      return preferences;
    } catch (error) {
      return rejectWithValue('Failed to update preferences');
    }
  }
);

export const updateNotificationPreferences = createAsyncThunk(
  'profile/updateNotificationPreferences',
  async (notifications: NotificationPreferences, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      return notifications;
    } catch (error) {
      return rejectWithValue('Failed to update notification preferences');
    }
  }
);

export const verifyAccount = createAsyncThunk(
  'profile/verifyAccount',
  async ({ userId, documents }: { userId: string; documents: string[] }, { rejectWithValue }) => {
    try {
      // Simulate API call for verification
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real app, this would be handled by the server
      const user = dummyUsers.find(u => u.id === userId);
      if (!user) {
        throw new Error('User not found');
      }
      
      const verifiedUser = { ...user, isVerified: true, updatedAt: new Date().toISOString() };
      return verifiedUser;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to verify account');
    }
  }
);

// Profile slice
const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setProfile: (state, action: PayloadAction<User>) => {
      state.profile = action.payload;
      state.isVerified = action.payload.isVerified;
    },
    updateProfileField: (state, action: PayloadAction<Partial<User>>) => {
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
      }
    },
    setPreferences: (state, action: PayloadAction<UserPreferences>) => {
      state.preferences = action.payload;
    },
    updateServiceRadius: (state, action: PayloadAction<number>) => {
      state.preferences.serviceRadius = action.payload;
    },
    updateFoodCategories: (state, action: PayloadAction<string[]>) => {
      state.preferences.foodCategories = action.payload;
    },
    toggleNotification: (state, action: PayloadAction<keyof NotificationPreferences>) => {
      const key = action.payload;
      state.preferences.notifications[key] = !state.preferences.notifications[key];
    },
    setVerificationStatus: (state, action: PayloadAction<boolean>) => {
      state.isVerified = action.payload;
      if (state.profile) {
        state.profile.isVerified = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch profile
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
        state.isVerified = action.payload.isVerified;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Update profile
    builder
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
        state.isVerified = action.payload.isVerified;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Update preferences
    builder
      .addCase(updatePreferences.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updatePreferences.fulfilled, (state, action) => {
        state.isLoading = false;
        state.preferences = action.payload;
      })
      .addCase(updatePreferences.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Update notification preferences
    builder
      .addCase(updateNotificationPreferences.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateNotificationPreferences.fulfilled, (state, action) => {
        state.isLoading = false;
        state.preferences.notifications = action.payload;
      })
      .addCase(updateNotificationPreferences.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Verify account
    builder
      .addCase(verifyAccount.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyAccount.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
        state.isVerified = true;
      })
      .addCase(verifyAccount.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const {
  clearError,
  setProfile,
  updateProfileField,
  setPreferences,
  updateServiceRadius,
  updateFoodCategories,
  toggleNotification,
  setVerificationStatus,
} = profileSlice.actions;

// Export reducer
export default profileSlice.reducer; 