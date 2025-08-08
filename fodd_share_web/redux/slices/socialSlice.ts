import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { socialService } from '../../services/socialService';

// State interface
interface SocialState {
  feed: any[];
  posts: any[];
  connections: any[];
  followers: any[];
  following: any[];
  stats: any | null;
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
  async (filters: any = {}, { rejectWithValue }) => {
    try {
      const response = await socialService.getSocialFeed(filters);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch social feed');
    }
  }
);

export const fetchUserPosts = createAsyncThunk(
  'social/fetchUserPosts',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await socialService.getUserPosts(userId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user posts');
    }
  }
);

export const createSocialPost = createAsyncThunk(
  'social/createPost',
  async (postData: any, { rejectWithValue }) => {
    try {
      const response = await socialService.createPost(postData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create post');
    }
  }
);

export const updateSocialPost = createAsyncThunk(
  'social/updatePost',
  async ({ id, updateData }: { id: string; updateData: any }, { rejectWithValue }) => {
    try {
      const response = await socialService.updatePost(id, updateData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update post');
    }
  }
);

export const deleteSocialPost = createAsyncThunk(
  'social/deletePost',
  async (id: string, { rejectWithValue }) => {
    try {
      await socialService.deletePost(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete post');
    }
  }
);

export const likePost = createAsyncThunk(
  'social/likePost',
  async (postId: string, { rejectWithValue }) => {
    try {
      const response = await socialService.likePost(postId);
      return { postId, ...response };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to like post');
    }
  }
);

export const unlikePost = createAsyncThunk(
  'social/unlikePost',
  async (postId: string, { rejectWithValue }) => {
    try {
      const response = await socialService.unlikePost(postId);
      return { postId, ...response };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to unlike post');
    }
  }
);

export const commentOnPost = createAsyncThunk(
  'social/commentOnPost',
  async ({ postId, comment }: { postId: string; comment: string }, { rejectWithValue }) => {
    try {
      const response = await socialService.commentOnPost(postId, comment);
      return { postId, comment: response };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to comment on post');
    }
  }
);

export const followUser = createAsyncThunk(
  'social/followUser',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await socialService.followUser(userId);
      return { userId, ...response };
    } catch (error: any) {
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
    } catch (error: any) {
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
    } catch (error: any) {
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
    } catch (error: any) {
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
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch social stats');
    }
  }
);

export const shareActivity = createAsyncThunk(
  'social/shareActivity',
  async (activityData: any, { rejectWithValue }) => {
    try {
      const response = await socialService.shareActivity(activityData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to share activity');
    }
  }
);

// Social slice
const socialSlice = createSlice({
  name: 'social',
  initialState,
  reducers: {
    addPostToFeed: (state, action: PayloadAction<any>) => {
      state.feed.unshift(action.payload);
    },
    removePostFromFeed: (state, action: PayloadAction<string>) => {
      state.feed = state.feed.filter(post => post.id !== action.payload);
      state.posts = state.posts.filter(post => post.id !== action.payload);
    },
    updatePostInFeed: (state, action: PayloadAction<{ id: string; updates: any }>) => {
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
      const updatePost = (post: any) => {
        if (post.id === postId) {
          post.isLiked = isLiked;
          post.likesCount = likesCount;
        }
      };
      state.feed.forEach(updatePost);
      state.posts.forEach(updatePost);
    },
    addComment: (state, action: PayloadAction<{ postId: string; comment: any }>) => {
      const { postId, comment } = action.payload;
      const updatePost = (post: any) => {
        if (post.id === postId) {
          post.commentsCount = (post.commentsCount || 0) + 1;
          if (post.comments) {
            post.comments.unshift(comment);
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
        state.feed = action.payload.data || action.payload;
        if (action.payload.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchSocialFeed.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch User Posts
      .addCase(fetchUserPosts.fulfilled, (state, action) => {
        state.posts = action.payload.data || action.payload;
      })
      
      // Create Post
      .addCase(createSocialPost.fulfilled, (state, action) => {
        const newPost = action.payload.data || action.payload;
        state.feed.unshift(newPost);
        state.posts.unshift(newPost);
      })
      
      // Update Post
      .addCase(updateSocialPost.fulfilled, (state, action) => {
        const updatedPost = action.payload.data || action.payload;
        const updatePostInArray = (posts: any[]) => 
          posts.map(post => post.id === updatedPost.id ? { ...post, ...updatedPost } : post);
        
        state.feed = updatePostInArray(state.feed);
        state.posts = updatePostInArray(state.posts);
      })
      
      // Delete Post
      .addCase(deleteSocialPost.fulfilled, (state, action) => {
        const postId = action.payload;
        state.feed = state.feed.filter(post => post.id !== postId);
        state.posts = state.posts.filter(post => post.id !== postId);
      })
      
      // Like Post
      .addCase(likePost.fulfilled, (state, action) => {
        const { postId } = action.payload;
        const updatePost = (post: any) => {
          if (post.id === postId) {
            post.isLiked = true;
            post.likesCount = (post.likesCount || 0) + 1;
          }
        };
        state.feed.forEach(updatePost);
        state.posts.forEach(updatePost);
      })
      
      // Unlike Post
      .addCase(unlikePost.fulfilled, (state, action) => {
        const { postId } = action.payload;
        const updatePost = (post: any) => {
          if (post.id === postId) {
            post.isLiked = false;
            post.likesCount = Math.max(0, (post.likesCount || 0) - 1);
          }
        };
        state.feed.forEach(updatePost);
        state.posts.forEach(updatePost);
      })
      
      // Comment on Post
      .addCase(commentOnPost.fulfilled, (state, action) => {
        const { postId } = action.payload;
        const updatePost = (post: any) => {
          if (post.id === postId) {
            post.commentsCount = (post.commentsCount || 0) + 1;
          }
        };
        state.feed.forEach(updatePost);
        state.posts.forEach(updatePost);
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
        state.followers = action.payload.data || action.payload;
      })
      
      // Fetch Following
      .addCase(fetchFollowing.fulfilled, (state, action) => {
        state.following = action.payload.data || action.payload;
      })
      
      // Fetch Social Stats
      .addCase(fetchSocialStats.fulfilled, (state, action) => {
        state.stats = action.payload.data || action.payload;
      })
      
      // Share Activity
      .addCase(shareActivity.fulfilled, (state, action) => {
        const newPost = action.payload.data || action.payload;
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

export default socialSlice.reducer;
