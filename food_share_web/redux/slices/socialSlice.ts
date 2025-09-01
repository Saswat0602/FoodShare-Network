import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { socialService } from '../../services/socialService';
import { getErrorMessage } from '../../utils/errorUtils';

import { SocialActivity, SocialPost, UserFollow, SocialStats } from '../../types/social';
import { User } from '../../types/user';

// Extended SocialActivity type for posts with like/comment functionality
interface SocialActivityWithInteractions extends SocialActivity {
  isLiked?: boolean;
  likesCount?: number;
  commentsCount?: number;
  comments?: Array<{
    id: string;
    userId: string;
    user?: { id: string; name: string; avatar?: string };
    content: string;
    createdAt: string;
  }>;
}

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
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch social feed'));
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
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch social recommendations'));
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
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch social notifications'));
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
      return rejectWithValue(getErrorMessage(error, 'Failed to mark notification as read'));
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
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch social settings'));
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
      return rejectWithValue(getErrorMessage(error, 'Failed to update social settings'));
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
      return rejectWithValue(getErrorMessage(error, 'Failed to follow user'));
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
      return rejectWithValue(getErrorMessage(error, 'Failed to unfollow user'));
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
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch followers'));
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
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch following'));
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
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch social stats'));
    }
  }
);

export const shareActivity = createAsyncThunk(
  'social/shareActivity',
  async (activityData: { type: string; title: string; description: string; metadata?: Record<string, unknown> }, { rejectWithValue }) => {
    try {
      const response = await socialService.shareActivity(activityData);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to share activity'));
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
      const updateFeedPost = (post: SocialActivity) => {
        if (post.id === postId) {
          (post as SocialActivityWithInteractions).isLiked = isLiked;
          (post as SocialActivityWithInteractions).likesCount = likesCount;
        }
      };
      const updatePost = (post: SocialPost) => {
        if (post.id === postId) {
          post.isLiked = isLiked;
          post.likesCount = likesCount;
        }
      };
      state.feed.forEach(updateFeedPost);
      state.posts.forEach(updatePost);
    },
    addComment: (state, action: PayloadAction<{ postId: string; comment: Record<string, unknown> }>) => {
      const { postId, comment } = action.payload;
      const updateFeedPost = (post: SocialActivity) => {
        if (post.id === postId) {
          const postWithInteractions = post as SocialActivityWithInteractions;
          postWithInteractions.commentsCount = (postWithInteractions.commentsCount || 0) + 1;
          if (postWithInteractions.comments) {
            postWithInteractions.comments.unshift(comment as {
              id: string;
              userId: string;
              user?: { id: string; name: string; avatar?: string };
              content: string;
              createdAt: string;
            });
          }
        }
      };
      const updatePost = (post: SocialPost) => {
        if (post.id === postId) {
          post.commentsCount = (post.commentsCount || 0) + 1;
          if (post.comments) {
            post.comments.unshift(comment as {
              id: string;
              userId: string;
              user?: User;
              content: string;
              createdAt: string;
            });
          }
        }
      };
      state.feed.forEach(updateFeedPost);
      state.posts.forEach(updatePost);
    },
    updateFollowStatus: (state, action: PayloadAction<{ userId: string; isFollowing: boolean }>) => {
      const { userId, isFollowing } = action.payload;
      if (isFollowing) {
        // Create a minimal UserFollow object - this should be replaced with actual data from API
        const newFollow: UserFollow = {
          id: `temp-${userId}`,
          followerId: 'current-user-id', // This should come from auth state
          follower: {} as User, // This should be the current user
          followingId: userId,
          following: {} as User, // This should come from API
          createdAt: new Date().toISOString()
        };
        state.following.push(newFollow);
      } else {
        state.following = state.following.filter(user => user.followingId !== userId);
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    resetSocial: () => {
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
      .addCase(fetchSocialRecommendations.fulfilled, () => {
        // Convert SocialRecommendation[] to UserFollow[] if needed
        // For now, we'll store recommendations separately or handle differently
        // state.connections = action.payload;
      })
      
      // Fetch Social Notifications
      .addCase(fetchSocialNotifications.fulfilled, () => {
        // Handle notifications if needed
      })
      
      // Mark Notification as Read
      .addCase(markNotificationAsRead.fulfilled, () => {
        // Handle notification read status if needed
      })
      
      // Fetch Social Settings
      .addCase(fetchSocialSettings.fulfilled, () => {
        // Handle settings if needed
      })
      
      // Update Social Settings
      .addCase(updateSocialSettings.fulfilled, () => {
        // Handle settings update if needed
      })
      
      // Follow User
      .addCase(followUser.fulfilled, (state, action) => {
        const { userId } = action.payload;
        // Create a minimal UserFollow object - this should be replaced with actual data from API
        const newFollow: UserFollow = {
          id: `temp-${userId}`,
          followerId: 'current-user-id', // This should come from auth state
          follower: {} as User, // This should be the current user
          followingId: userId,
          following: {} as User, // This should come from API
          createdAt: new Date().toISOString()
        };
        state.following.push(newFollow);
      })
      
      // Unfollow User
      .addCase(unfollowUser.fulfilled, (state, action) => {
        const { userId } = action.payload;
        state.following = state.following.filter(user => user.followingId !== userId);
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
        // Only add to feed since createPost returns SocialActivity, not SocialPost
        state.feed.unshift(newPost);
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
