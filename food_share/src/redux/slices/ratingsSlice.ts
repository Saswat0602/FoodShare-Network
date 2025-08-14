import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import ratingsService, { Rating, CreateRatingData, UpdateRatingData, RatingStats, RatingFilters } from '../../services/ratingsService';

// State interface
interface RatingsState {
  ratings: Rating[];
  filteredRatings: Rating[];
  selectedRating: Rating | null;
  filters: RatingFilters;
  stats: RatingStats | null;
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
const initialState: RatingsState = {
  ratings: [],
  filteredRatings: [],
  selectedRating: null,
  filters: {},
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
export const fetchRatings = createAsyncThunk(
  'ratings/fetchRatings',
  async (filters: RatingFilters = {}, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getRatings(filters);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch ratings');
    }
  }
);

export const fetchRatingById = createAsyncThunk(
  'ratings/fetchRatingById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getRatingById(id);
      return response.rating;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch rating');
    }
  }
);

export const createRating = createAsyncThunk(
  'ratings/createRating',
  async (ratingData: CreateRatingData, { rejectWithValue }) => {
    try {
      const response = await ratingsService.createRating(ratingData);
      return response.rating;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create rating');
    }
  }
);

export const updateRating = createAsyncThunk(
  'ratings/updateRating',
  async ({ id, updateData }: { id: string; updateData: UpdateRatingData }, { rejectWithValue }) => {
    try {
      const response = await ratingsService.updateRating(id, updateData);
      return response.rating;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update rating');
    }
  }
);

export const deleteRating = createAsyncThunk(
  'ratings/deleteRating',
  async (id: string, { rejectWithValue }) => {
    try {
      await ratingsService.deleteRating(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete rating');
    }
  }
);

export const fetchRatingStats = createAsyncThunk(
  'ratings/fetchRatingStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getRatingStats();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch rating stats');
    }
  }
);

export const fetchTopUsers = createAsyncThunk(
  'ratings/fetchTopUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getTopUsers();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch top users');
    }
  }
);

export const fetchDonationRatings = createAsyncThunk(
  'ratings/fetchDonationRatings',
  async (donationId: string, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getDonationRatings(donationId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch donation ratings');
    }
  }
);

// Ratings slice
const ratingsSlice = createSlice({
  name: 'ratings',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action: PayloadAction<RatingFilters>) => {
      state.filters = action.payload;
      state.filteredRatings = applyFilters(state.ratings, action.payload);
    },
    clearFilters: (state) => {
      state.filters = {};
      state.filteredRatings = state.ratings;
    },
    setSelectedRating: (state, action: PayloadAction<Rating | null>) => {
      state.selectedRating = action.payload;
    },
    addRating: (state, action: PayloadAction<Rating>) => {
      state.ratings.unshift(action.payload);
      state.filteredRatings = applyFilters(state.ratings, state.filters);
    },
    updateRatingInState: (state, action: PayloadAction<Partial<Rating> & { id: string }>) => {
      const index = state.ratings.findIndex(r => r.id === action.payload.id);
      if (index !== -1) {
        state.ratings[index] = { ...state.ratings[index], ...action.payload };
        state.filteredRatings = applyFilters(state.ratings, state.filters);
        
        if (state.selectedRating?.id === action.payload.id) {
          state.selectedRating = { ...state.selectedRating, ...action.payload };
        }
      }
    },
    removeRating: (state, action: PayloadAction<string>) => {
      state.ratings = state.ratings.filter(r => r.id !== action.payload);
      state.filteredRatings = applyFilters(state.ratings, state.filters);
      
      if (state.selectedRating?.id === action.payload) {
        state.selectedRating = null;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch ratings
    builder
      .addCase(fetchRatings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchRatings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.ratings = action.payload.ratings;
        state.filteredRatings = applyFilters(action.payload.ratings, state.filters);
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchRatings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch rating by ID
    builder
      .addCase(fetchRatingById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchRatingById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedRating = action.payload;
      })
      .addCase(fetchRatingById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create rating
    builder
      .addCase(createRating.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createRating.fulfilled, (state, action) => {
        state.isLoading = false;
        state.ratings.unshift(action.payload);
        state.filteredRatings = applyFilters(state.ratings, state.filters);
      })
      .addCase(createRating.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update rating
    builder
      .addCase(updateRating.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateRating.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.ratings.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.ratings[index] = action.payload;
          state.filteredRatings = applyFilters(state.ratings, state.filters);
        }
        
        if (state.selectedRating?.id === action.payload.id) {
          state.selectedRating = action.payload;
        }
      })
      .addCase(updateRating.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete rating
    builder
      .addCase(deleteRating.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteRating.fulfilled, (state, action) => {
        state.isLoading = false;
        const deletedId = action.payload;
        state.ratings = state.ratings.filter(r => r.id !== deletedId);
        state.filteredRatings = applyFilters(state.ratings, state.filters);
        
        if (state.selectedRating?.id === deletedId) {
          state.selectedRating = null;
        }
      })
      .addCase(deleteRating.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch rating stats
    builder
      .addCase(fetchRatingStats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchRatingStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.stats = action.payload;
      })
      .addCase(fetchRatingStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch top users
    builder
      .addCase(fetchTopUsers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTopUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        // Handle top users data if needed
      })
      .addCase(fetchTopUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch donation ratings
    builder
      .addCase(fetchDonationRatings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDonationRatings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.ratings = action.payload.ratings;
        state.filteredRatings = applyFilters(action.payload.ratings, state.filters);
      })
      .addCase(fetchDonationRatings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Helper function to apply filters
const applyFilters = (ratings: Rating[], filters: RatingFilters): Rating[] => {
  let filtered = [...ratings];
  
  // Rating filter
  if (filters.rating) {
    filtered = filtered.filter(rating => rating.rating === filters.rating);
  }
  
  // Date range filter
  if (filters.dateRange?.start && filters.dateRange?.end) {
    const startDate = new Date(filters.dateRange.start);
    const endDate = new Date(filters.dateRange.end);
    filtered = filtered.filter(rating => {
      const ratingDate = new Date(rating.createdAt);
      return ratingDate >= startDate && ratingDate <= endDate;
    });
  }
  
  // Sort by date (newest first)
  filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  return filtered;
};

// Export actions
export const {
  clearError,
  setFilters,
  clearFilters,
  setSelectedRating,
  addRating,
  updateRatingInState,
  removeRating,
} = ratingsSlice.actions;

// Export reducer
export default ratingsSlice.reducer; 