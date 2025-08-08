import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { SocialPost, SocialConnection, SocialFeed, SocialStats } from '../../types';
import socialService from '../../services/socialService';

// State interface
interface SocialState {
  feed: SocialFeed[];
  posts: SocialPost[];
  connections: SocialConnection[];
  followers: SocialConnection[];
  following: SocialConnection[];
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
      return response;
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
      return response;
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
      return response;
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
      return response;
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
      return response;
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
    clearError: (state) => {
      state.error = null;
    },
    addPost: (state, action: PayloadAction<SocialPost>) => {
      state.posts.unshift(action.payload);
      state.feed.unshift({ type: 'post', data: action.payload });
    },
    updatePostInState: (state, action: PayloadAction<Partial<SocialPost> & { id: string }>) => {
      const index = state.posts.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.posts[index] = { ...state.posts[index], ...action.payload };
      }
      
      const feedIndex = state.feed.findIndex(f => f.type === 'post' && f.data.id === action.payload.id);
      if (feedIndex !== -1) {
        state.feed[feedIndex] = { ...state.feed[feedIndex], data: { ...state.feed[feedIndex].data, ...action.payload } };
      }
    },
    removePost: (state, action: PayloadAction<string>) => {
      state.posts = state.posts.filter(p => p.id !== action.payload);
      state.feed = state.feed.filter(f => !(f.type === 'post' && f.data.id === action.payload));
    },
    addConnection: (state, action: PayloadAction<SocialConnection>) => {
      state.connections.push(action.payload);
    },
    removeConnection: (state, action: PayloadAction<string>) => {
      state.connections = state.connections.filter(c => c.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    // Fetch social feed
    builder
      .addCase(fetchSocialFeed.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSocialFeed.fulfilled, (state, action) => {
        state.isLoading = false;
        state.feed = action.payload.feed;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchSocialFeed.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch user posts
    builder
      .addCase(fetchUserPosts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserPosts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.posts = action.payload.posts;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchUserPosts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create social post
    builder
      .addCase(createSocialPost.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createSocialPost.fulfilled, (state, action) => {
        state.isLoading = false;
        state.posts.unshift(action.payload);
        state.feed.unshift({ type: 'post', data: action.payload });
      })
      .addCase(createSocialPost.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update social post
    builder
      .addCase(updateSocialPost.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateSocialPost.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.posts.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.posts[index] = action.payload;
        }
        
        const feedIndex = state.feed.findIndex(f => f.type === 'post' && f.data.id === action.payload.id);
        if (feedIndex !== -1) {
          state.feed[feedIndex] = { ...state.feed[feedIndex], data: action.payload };
        }
      })
      .addCase(updateSocialPost.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete social post
    builder
      .addCase(deleteSocialPost.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteSocialPost.fulfilled, (state, action) => {
        state.isLoading = false;
        state.posts = state.posts.filter(p => p.id !== action.payload);
        state.feed = state.feed.filter(f => !(f.type === 'post' && f.data.id === action.payload));
      })
      .addCase(deleteSocialPost.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Like post
    builder
      .addCase(likePost.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(likePost.fulfilled, (state, action) => {
        state.isLoading = false;
        // Update post like status
        const postIndex = state.posts.findIndex(p => p.id === action.payload.postId);
        if (postIndex !== -1) {
          state.posts[postIndex].isLiked = true;
          state.posts[postIndex].likeCount = (state.posts[postIndex].likeCount || 0) + 1;
        }
      })
      .addCase(likePost.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Unlike post
    builder
      .addCase(unlikePost.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(unlikePost.fulfilled, (state, action) => {
        state.isLoading = false;
        // Update post like status
        const postIndex = state.posts.findIndex(p => p.id === action.payload.postId);
        if (postIndex !== -1) {
          state.posts[postIndex].isLiked = false;
          state.posts[postIndex].likeCount = Math.max(0, (state.posts[postIndex].likeCount || 1) - 1);
        }
      })
      .addCase(unlikePost.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Follow user
    builder
      .addCase(followUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(followUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.connections.push(action.payload);
      })
      .addCase(followUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Unfollow user
    builder
      .addCase(unfollowUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(unfollowUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.connections = state.connections.filter(c => c.id !== action.payload.id);
      })
      .addCase(unfollowUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch followers
    builder
      .addCase(fetchFollowers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFollowers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.followers = action.payload;
      })
      .addCase(fetchFollowers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch following
    builder
      .addCase(fetchFollowing.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFollowing.fulfilled, (state, action) => {
        state.isLoading = false;
        state.following = action.payload;
      })
      .addCase(fetchFollowing.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch social stats
    builder
      .addCase(fetchSocialStats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSocialStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.stats = action.payload;
      })
      .addCase(fetchSocialStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Share activity
    builder
      .addCase(shareActivity.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(shareActivity.fulfilled, (state, action) => {
        state.isLoading = false;
        // Add activity to feed
        state.feed.unshift({ type: 'activity', data: action.payload });
      })
      .addCase(shareActivity.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const {
  clearError,
  addPost,
  updatePostInState,
  removePost,
  addConnection,
  removeConnection,
} = socialSlice.actions;

// Export reducer
export default socialSlice.reducer; 