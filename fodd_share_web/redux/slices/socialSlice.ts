import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { socialService } from '../../services/socialService';

import { SocialActivity, SocialPost, UserFollow, SocialStats } from '../../types/social';

// State interface
interface SocialState {
  feed: SocialActivity[];
  posts: SocialPost[];
  connections: UserFollow[];
  followers: UserFollow[];
  following: UserFollow[];
  stats: SocialStats | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Initial state
const initialState: SocialState = {
  feed: [],
  posts: [],
  connections: [],
  followers: [],
  following: [],
  stats: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

// Async thunks
export const fetchSocialFeed = createAsyncThunk(
  'social/fetchFeed',
  async (filters: Record<string, unknown> = {}, { rejectWithValue }) => {
    try {
      const response = await socialService.getSocialFeed(filters);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch social feed');
    }
  }
);

export const fetchSocialRecommendations = createAsyncThunk(
  'social/fetchRecommendations',
  async (limit: number | undefined, { rejectWithValue }) => {
    try {
      const response = await socialService.getSocialRecommendations(limit);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch social recommendations');
    }
  }
);

export const fetchSocialNotifications = createAsyncThunk(
  'social/fetchNotifications',
  async ({ page, limit }: { page?: number; limit?: number } = {}, { rejectWithValue }) => {
    try {
      const response = await socialService.getSocialNotifications(page, limit);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch social notifications');
    }
  }
);

export const markNotificationAsRead = createAsyncThunk(
  'social/markNotificationAsRead',
  async (notificationId: string, { rejectWithValue }) => {
    try {
      const response = await socialService.markNotificationAsRead(notificationId);
      return { notificationId, ...response };
    } catch (error: unknown) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark notification as read');
    }
  }
);

export const fetchSocialSettings = createAsyncThunk(
  'social/fetchSettings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await socialService.getSocialSettings();
      return response;
    } catch (error: unknown) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch social settings');
    }
  }
);

export const updateSocialSettings = createAsyncThunk(
  'social/updateSettings',
  async (settings: Record<string, unknown>, { rejectWithValue }) => {
    try {
      const response = await socialService.updateSocialSettings(settings);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update social settings');
    }
  }
);

export const followUser = createAsyncThunk(
  'social/followUser',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await socialService.followUser(userId);
      return { userId, ...response };
    } catch (error: unknown) {
      return rejectWithValue(error.response?.data?.message || 'Failed to follow user');
    }
  }
);

export const unfollowUser = createAsyncThunk(
  'social/unfollowUser',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await socialService.unfollowUser(userId);
      return { userId, ...response };
    } catch (error: unknown) {
      return rejectWithValue(error.response?.data?.message || 'Failed to unfollow user');
    }
  }
);

export const fetchFollowers = createAsyncThunk(
  'social/fetchFollowers',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await socialService.getFollowers(userId);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch followers');
    }
  }
);

export const fetchFollowing = createAsyncThunk(
  'social/fetchFollowing',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await socialService.getFollowing(userId);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch following');
    }
  }
);

export const fetchSocialStats = createAsyncThunk(
  'social/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await socialService.getSocialStats();
      return response;
    } catch (error: unknown) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch social stats');
    }
  }
);

export const shareActivity = createAsyncThunk(
  'social/shareActivity',
  async (activityData: Record<string, unknown>, { rejectWithValue }) => {
    try {
      const response = await socialService.shareActivity(activityData);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(error.response?.data?.message || 'Failed to share activity');
    }
  }
);

export const createPost = createAsyncThunk(
  'social/createPost',
  async (postData: { content: string; images?: string[] }, { rejectWithValue }) => {
    try {
      const response = await socialService.createPost(postData);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to create post');
    }
  }
);

// Social slice
const socialSlice = createSlice({
  name: 'social',
  initialState,
  reducers: {
    addPostToFeed: (state, action: PayloadAction<SocialActivity>) => {
      state.feed.unshift(action.payload);
    },
    removePostFromFeed: (state, action: PayloadAction<string>) => {
      state.feed = state.feed.filter(post => post.id !== action.payload);
      state.posts = state.posts.filter(post => post.id !== action.payload);
    },
    updatePostInFeed: (state, action: PayloadAction<{ id: string; updates: Partial<SocialActivity> }>) => {
      const { id, updates } = action.payload;
      const feedPostIndex = state.feed.findIndex(post => post.id === id);
      if (feedPostIndex !== -1) {
        state.feed[feedPostIndex] = { ...state.feed[feedPostIndex], ...updates };
      }
      const postIndex = state.posts.findIndex(post => post.id === id);
      if (postIndex !== -1) {
        state.posts[postIndex] = { ...state.posts[postIndex], ...updates };
      }
    },
    togglePostLike: (state, action: PayloadAction<{ postId: string; isLiked: boolean; likesCount: number }>) => {
      const { postId, isLiked, likesCount } = action.payload;
      const updatePost = (post: SocialActivity) => {
        if (post.id === postId) {
          (post as any).isLiked = isLiked;
          (post as any).likesCount = likesCount;
        }
      };
      state.feed.forEach(updatePost);
      state.posts.forEach(updatePost);
    },
    addComment: (state, action: PayloadAction<{ postId: string; comment: Record<string, unknown> }>) => {
      const { postId, comment } = action.payload;
      const updatePost = (post: SocialActivity) => {
        if (post.id === postId) {
          (post as any).commentsCount = ((post as any).commentsCount || 0) + 1;
          if ((post as any).comments) {
            (post as any).comments.unshift(comment);
          }
        }
      };
      state.feed.forEach(updatePost);
      state.posts.forEach(updatePost);
    },
    updateFollowStatus: (state, action: PayloadAction<{ userId: string; isFollowing: boolean }>) => {
      const { userId, isFollowing } = action.payload;
      if (isFollowing) {
        state.following.push({ id: userId });
      } else {
        state.following = state.following.filter(user => user.id !== userId);
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    resetSocial: (state) => {
      return { ...initialState };
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Social Feed
      .addCase(fetchSocialFeed.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSocialFeed.fulfilled, (state, action) => {
        state.isLoading = false;
        state.feed = action.payload.activities;
        if (action.payload.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchSocialFeed.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch Social Recommendations
      .addCase(fetchSocialRecommendations.fulfilled, (state, action) => {
        state.connections = action.payload;
      })
      
      // Fetch Social Notifications
      .addCase(fetchSocialNotifications.fulfilled, (state, action) => {
        // Handle notifications if needed
      })
      
      // Mark Notification as Read
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        // Handle notification read status if needed
      })
      
      // Fetch Social Settings
      .addCase(fetchSocialSettings.fulfilled, (state, action) => {
        // Handle settings if needed
      })
      
      // Update Social Settings
      .addCase(updateSocialSettings.fulfilled, (state, action) => {
        // Handle settings update if needed
      })
      
      // Follow User
      .addCase(followUser.fulfilled, (state, action) => {
        const { userId } = action.payload;
        state.following.push({ id: userId });
      })
      
      // Unfollow User
      .addCase(unfollowUser.fulfilled, (state, action) => {
        const { userId } = action.payload;
        state.following = state.following.filter(user => user.id !== userId);
      })
      
      // Fetch Followers
      .addCase(fetchFollowers.fulfilled, (state, action) => {
        state.followers = action.payload;
      })
      
      // Fetch Following
      .addCase(fetchFollowing.fulfilled, (state, action) => {
        state.following = action.payload;
      })
      
      // Fetch Social Stats
      .addCase(fetchSocialStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })
      
      // Create Post
      .addCase(createPost.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.isLoading = false;
        const newPost = action.payload;
        state.feed.unshift(newPost);
        state.posts.unshift(newPost);
      })
      .addCase(createPost.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Share Activity
      .addCase(shareActivity.fulfilled, (state, action) => {
        const newPost = action.payload;
        state.feed.unshift(newPost);
      });
  },
});

export const {
  addPostToFeed,
  removePostFromFeed,
  updatePostInFeed,
  togglePostLike,
  addComment,
  updateFollowStatus,
  clearError,
  resetSocial,
} = socialSlice.actions;

// Export aliases for common actions
export const fetchSocialPosts = fetchSocialFeed;
export const likePost = togglePostLike;
export const commentOnPost = addComment;

export default socialSlice.reducer;
