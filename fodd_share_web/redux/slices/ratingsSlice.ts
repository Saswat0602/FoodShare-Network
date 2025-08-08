import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ratingsService } from '../../services/ratingsService';

// State interface
interface RatingsState {
  ratings: any[];
  filteredRatings: any[];
  selectedRating: any | null;
  filters: any;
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
  async (filters: any = {}, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getRatings(filters);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch ratings');
    }
  }
);

export const fetchRatingById = createAsyncThunk(
  'ratings/fetchById',
  async (ratingId: string, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getRatingById(ratingId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch rating');
    }
  }
);

export const createRating = createAsyncThunk(
  'ratings/createRating',
  async (ratingData: any, { rejectWithValue }) => {
    try {
      const response = await ratingsService.createRating(ratingData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create rating');
    }
  }
);

export const updateRating = createAsyncThunk(
  'ratings/updateRating',
  async ({ id, updateData }: { id: string; updateData: any }, { rejectWithValue }) => {
    try {
      const response = await ratingsService.updateRating(id, updateData);
      return response;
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
  'ratings/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getRatingStats();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch rating stats');
    }
  }
);

export const fetchUserRatings = createAsyncThunk(
  'ratings/fetchUserRatings',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getUserRatings(userId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user ratings');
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
    setFilters: (state, action: PayloadAction<any>) => {
      state.filters = action.payload;
      state.filteredRatings = applyFilters(state.ratings, action.payload);
    },
    clearFilters: (state) => {
      state.filters = {};
      state.filteredRatings = state.ratings;
    },
    setSelectedRating: (state, action: PayloadAction<any | null>) => {
      state.selectedRating = action.payload;
    },
    addRating: (state, action: PayloadAction<any>) => {
      state.ratings.unshift(action.payload);
      state.filteredRatings = applyFilters(state.ratings, state.filters);
    },
    updateRatingInList: (state, action: PayloadAction<any>) => {
      const updatedRating = action.payload;
      const updateRatingInArray = (ratings: any[]) => 
        ratings.map(rating => rating.id === updatedRating.id ? { ...rating, ...updatedRating } : rating);
      
      state.ratings = updateRatingInArray(state.ratings);
      state.filteredRatings = applyFilters(state.ratings, state.filters);
      
      if (state.selectedRating?.id === updatedRating.id) {
        state.selectedRating = { ...state.selectedRating, ...updatedRating };
      }
    },
    removeRating: (state, action: PayloadAction<string>) => {
      const ratingId = action.payload;
      state.ratings = state.ratings.filter(rating => rating.id !== ratingId);
      state.filteredRatings = state.filteredRatings.filter(rating => rating.id !== ratingId);
      
      if (state.selectedRating?.id === ratingId) {
        state.selectedRating = null;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    resetRatings: (state) => {
      return { ...initialState };
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Ratings
      .addCase(fetchRatings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchRatings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.ratings = action.payload.data || action.payload;
        state.filteredRatings = applyFilters(state.ratings, state.filters);
        if (action.payload.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchRatings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch Rating by ID
      .addCase(fetchRatingById.fulfilled, (state, action) => {
        state.selectedRating = action.payload;
      })
      
      // Create Rating
      .addCase(createRating.fulfilled, (state, action) => {
        const newRating = action.payload;
        state.ratings.unshift(newRating);
        state.filteredRatings = applyFilters(state.ratings, state.filters);
      })
      
      // Update Rating
      .addCase(updateRating.fulfilled, (state, action) => {
        const updatedRating = action.payload;
        const updateRatingInArray = (ratings: any[]) => 
          ratings.map(rating => rating.id === updatedRating.id ? { ...rating, ...updatedRating } : rating);
        
        state.ratings = updateRatingInArray(state.ratings);
        state.filteredRatings = applyFilters(state.ratings, state.filters);
        
        if (state.selectedRating?.id === updatedRating.id) {
          state.selectedRating = { ...state.selectedRating, ...updatedRating };
        }
      })
      
      // Delete Rating
      .addCase(deleteRating.fulfilled, (state, action) => {
        const ratingId = action.payload;
        state.ratings = state.ratings.filter(rating => rating.id !== ratingId);
        state.filteredRatings = state.filteredRatings.filter(rating => rating.id !== ratingId);
        
        if (state.selectedRating?.id === ratingId) {
          state.selectedRating = null;
        }
      })
      
      // Fetch Rating Stats
      .addCase(fetchRatingStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })
      
      // Fetch User Ratings
      .addCase(fetchUserRatings.fulfilled, (state, action) => {
        state.ratings = action.payload.data || action.payload;
        state.filteredRatings = applyFilters(state.ratings, state.filters);
      })
      
      // Fetch Donation Ratings
      .addCase(fetchDonationRatings.fulfilled, (state, action) => {
        state.ratings = action.payload.data || action.payload;
        state.filteredRatings = applyFilters(state.ratings, state.filters);
      });
  },
});

// Helper function to apply filters
function applyFilters(ratings: any[], filters: any): any[] {
  let filtered = [...ratings];
  
  if (filters.rating) {
    filtered = filtered.filter(r => r.rating >= filters.rating);
  }
  
  if (filters.userId) {
    filtered = filtered.filter(r => r.userId === filters.userId);
  }
  
  if (filters.donationId) {
    filtered = filtered.filter(r => r.donationId === filters.donationId);
  }
  
  if (filters.dateFrom) {
    filtered = filtered.filter(r => new Date(r.createdAt) >= new Date(filters.dateFrom));
  }
  
  if (filters.dateTo) {
    filtered = filtered.filter(r => new Date(r.createdAt) <= new Date(filters.dateTo));
  }
  
  return filtered;
}

export const {
  setFilters,
  clearFilters,
  setSelectedRating,
  addRating,
  updateRatingInList,
  removeRating,
  clearError,
  resetRatings,
} = ratingsSlice.actions;

export default ratingsSlice.reducer;
