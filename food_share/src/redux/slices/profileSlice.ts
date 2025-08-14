import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User, NotificationPreferences } from '../../types';
import userService, { UserPreferences } from '../../services/userService';

// State interface
interface ProfileState {
  profile: User | null;
  preferences: {
    notifications: NotificationPreferences;
    serviceRadius: number;
    foodCategories: string[];
  };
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
  async (_, { rejectWithValue }) => {
    try {
      const user = await userService.getProfile();
      return user;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch profile');
    }
  }
);

export const updateProfile = createAsyncThunk(
  'profile/updateProfile',
  async (updates: Partial<User>, { rejectWithValue }) => {
    try {
      const user = await userService.updateProfile(updates);
      return user;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
    }
  }
);

export const updatePreferences = createAsyncThunk(
  'profile/updatePreferences',
  async (preferences: { notifications?: NotificationPreferences; serviceRadius?: number; foodCategories?: string[] }, { rejectWithValue }) => {
    try {
      // Convert to service format
      const servicePreferences: Partial<UserPreferences> = {};
      if (preferences.notifications) {
        servicePreferences.pushNotifications = preferences.notifications.push;
        servicePreferences.emailNotifications = preferences.notifications.email;
        servicePreferences.smsNotifications = preferences.notifications.sms;
        servicePreferences.newDonations = preferences.notifications.newDonations;
        servicePreferences.donationUpdates = preferences.notifications.pickupUpdates;
        servicePreferences.ratingNotifications = preferences.notifications.ratings;
        servicePreferences.achievementNotifications = preferences.notifications.verificationApproved;
        servicePreferences.socialNotifications = preferences.notifications.verificationRejected;
      }
      
      const updatedPreferences = await userService.updatePreferences(servicePreferences);
      
      // Convert back to our format
      return {
        notifications: {
          push: updatedPreferences.pushNotifications,
          email: updatedPreferences.emailNotifications,
          sms: updatedPreferences.smsNotifications,
          newDonations: updatedPreferences.newDonations,
          pickupUpdates: updatedPreferences.donationUpdates,
          ratings: updatedPreferences.ratingNotifications,
          verificationApproved: updatedPreferences.achievementNotifications,
          verificationRejected: updatedPreferences.socialNotifications,
        },
        serviceRadius: preferences.serviceRadius || 10,
        foodCategories: preferences.foodCategories || ['fruits', 'vegetables', 'dairy', 'bread'],
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update preferences');
    }
  }
);

export const updateNotificationPreferences = createAsyncThunk(
  'profile/updateNotificationPreferences',
  async (notifications: Partial<NotificationPreferences>, { rejectWithValue }) => {
    try {
      const updatedPreferences = await userService.updatePreferences({ 
        notifications: {
          email: notifications.email ?? false,
          push: notifications.push ?? false,
          sms: notifications.sms ?? false,
          donationAlerts: notifications.donationAlerts ?? false,
          claimUpdates: notifications.claimUpdates ?? false,
          volunteerOpportunities: notifications.volunteerOpportunities ?? false,
          communityUpdates: notifications.communityUpdates ?? false,
          newDonations: notifications.newDonations ?? false,
          pickupUpdates: notifications.pickupUpdates ?? false,
          ratings: notifications.ratings ?? false,
        }
      });
      return {
        notifications: updatedPreferences.notifications,
        serviceRadius: 10,
        foodCategories: ['fruits', 'vegetables', 'dairy', 'bread'],
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update notification preferences');
    }
  }
);

export const verifyAccount = createAsyncThunk(
  'profile/verifyAccount',
  async (documents: string[], { rejectWithValue }) => {
    try {
      // For now, we'll just update the profile to mark as verified
      // In a real app, this would be handled by a verification service
      const user = await userService.updateProfile({ 
        // Add verification fields when available
      });
      return { ...user, isVerified: true };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to verify account');
    }
  }
);

export const uploadAvatar = createAsyncThunk(
  'profile/uploadAvatar',
  async (imageUri: string, { rejectWithValue }) => {
    try {
      const response = await userService.uploadAvatar(imageUri);
      return response.avatarUrl;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to upload avatar');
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
    setPreferences: (state, action: PayloadAction<{ notifications: NotificationPreferences; serviceRadius: number; foodCategories: string[] }>) => {
      state.preferences = {
        notifications: action.payload.notifications,
        serviceRadius: action.payload.serviceRadius,
        foodCategories: action.payload.foodCategories,
      };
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
        if (action.payload.preferences) {
          state.preferences = action.payload.preferences;
        }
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
        state.preferences = {
          notifications: action.payload.notifications,
          serviceRadius: action.payload.serviceRadius,
          foodCategories: action.payload.foodCategories,
        };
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
        state.preferences = {
          notifications: action.payload.notifications,
          serviceRadius: action.payload.serviceRadius,
          foodCategories: action.payload.foodCategories,
        };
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

    // Upload avatar
    builder
      .addCase(uploadAvatar.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(uploadAvatar.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.profile) {
          state.profile.profilePhoto = action.payload;
        }
      })
      .addCase(uploadAvatar.rejected, (state, action) => {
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