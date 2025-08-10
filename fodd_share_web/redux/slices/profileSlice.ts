import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { UserNotificationPreferences } from '../../types';
import { UserProfile } from '../../types/auth';
import userService, { UserPreferences } from '../../services/userService';
import { getErrorMessage } from '../../utils/errorUtils';

// Extended User type that includes UserProfile properties plus additional Redux state properties
interface ExtendedUser extends UserProfile {
  isVerified: boolean;
  preferences?: UserPreferences;
  role?: string;
}

// State interface
interface ProfileState {
  profile: ExtendedUser | null;
  preferences: {
    notifications: UserNotificationPreferences;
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

// Helper function to convert UserProfile to ExtendedUser
const convertToExtendedUser = (userProfile: UserProfile): ExtendedUser => {
  return {
    ...userProfile,
    isVerified: false, // Default value, should be updated from auth state or API
    preferences: undefined,
    role: undefined,
  };
};

// Async thunks
export const fetchProfile = createAsyncThunk(
  'profile/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const userProfile = await userService.getProfile();
      return convertToExtendedUser(userProfile);
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch profile'));
    }
  }
);

export const updateProfile = createAsyncThunk(
  'profile/updateProfile',
  async (updates: Partial<UserProfile>, { rejectWithValue }) => {
    try {
      const userProfile = await userService.updateProfile(updates);
      return convertToExtendedUser(userProfile);
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to update profile'));
    }
  }
);

export const updatePreferences = createAsyncThunk(
  'profile/updatePreferences',
  async (preferences: { notifications?: UserNotificationPreferences; serviceRadius?: number; foodCategories?: string[] }, { rejectWithValue }) => {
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
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to update preferences'));
    }
  }
);

export const updateNotificationPreferences = createAsyncThunk(
  'profile/updateNotificationPreferences',
  async (notifications: Partial<UserNotificationPreferences>, { rejectWithValue }) => {
    try {
      const updatedPreferences = await userService.updatePreferences({ 
        pushNotifications: notifications.push,
        emailNotifications: notifications.email,
        smsNotifications: notifications.sms,
        newDonations: notifications.newDonations,
        donationUpdates: notifications.pickupUpdates,
        claimUpdates: notifications.pickupUpdates,
        pickupReminders: notifications.pickupUpdates,
        ratingNotifications: notifications.ratings,
        achievementNotifications: notifications.verificationApproved,
        socialNotifications: notifications.verificationRejected,
      });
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
        serviceRadius: 10,
        foodCategories: ['fruits', 'vegetables', 'dairy', 'bread'],
      };
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to update notification preferences'));
    }
  }
);

export const verifyAccount = createAsyncThunk(
  'profile/verifyAccount',
  async (documents: string[], { rejectWithValue }) => {
    try {
      // For now, we'll just update the profile to mark as verified
      // In a real app, this would be handled by a verification service
      const userProfile = await userService.updateProfile({ 
        // Add verification fields when available
      });
      return { ...convertToExtendedUser(userProfile), isVerified: true };
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to verify account'));
    }
  }
);

export const uploadAvatar = createAsyncThunk(
  'profile/uploadAvatar',
  async (imageUri: string, { rejectWithValue }) => {
    try {
      const response = await userService.uploadAvatar(imageUri);
      return response.avatarUrl;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to upload avatar'));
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
    setProfile: (state, action: PayloadAction<ExtendedUser>) => {
      state.profile = action.payload;
      state.isVerified = action.payload.isVerified;
    },
    updateProfileField: (state, action: PayloadAction<Partial<ExtendedUser>>) => {
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
      }
    },
    setPreferences: (state, action: PayloadAction<{ notifications: UserNotificationPreferences; serviceRadius: number; foodCategories: string[] }>) => {
      state.preferences = action.payload;
    },
    updateServiceRadius: (state, action: PayloadAction<number>) => {
      state.preferences.serviceRadius = action.payload;
    },
    updateFoodCategories: (state, action: PayloadAction<string[]>) => {
      state.preferences.foodCategories = action.payload;
    },
    toggleNotification: (state, action: PayloadAction<keyof UserNotificationPreferences>) => {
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
        state.preferences = action.payload;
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
          state.profile.avatar = action.payload;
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