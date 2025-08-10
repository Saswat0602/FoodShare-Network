import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ratingsService } from '../../services/ratingsService';
import { Rating, RatingFilters, RatingStats, CreateRatingDto, UpdateRatingDto } from '../../types/ratings';
import { getErrorMessage } from '../../utils/errorUtils';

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
      const response = await ratingsService.getUserRatings(filters);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch ratings'));
    }
  }
);

export const fetchRatingById = createAsyncThunk(
  'ratings/fetchById',
  async (ratingId: string, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getRatingById(ratingId);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch rating'));
    }
  }
);

export const createRating = createAsyncThunk(
  'ratings/createRating',
  async (ratingData: CreateRatingDto, { rejectWithValue }) => {
    try {
      const response = await ratingsService.createRating(ratingData);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to create rating'));
    }
  }
);

export const updateRating = createAsyncThunk(
  'ratings/updateRating',
  async ({ id, updateData }: { id: string; updateData: UpdateRatingDto }, { rejectWithValue }) => {
    try {
      const response = await ratingsService.updateRating(id, updateData);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to update rating'));
    }
  }
);

export const deleteRating = createAsyncThunk(
  'ratings/deleteRating',
  async (id: string, { rejectWithValue }) => {
    try {
      await ratingsService.deleteRating(id);
      return id;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to delete rating'));
    }
  }
);

export const fetchRatingStats = createAsyncThunk(
  'ratings/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getUserRatingStats();
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch rating stats'));
    }
  }
);

export const fetchUserRatings = createAsyncThunk(
  'ratings/fetchUserRatings',
  async (filters: RatingFilters = {}, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getUserRatings(filters);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch user ratings'));
    }
  }
);

export const fetchDonationRatings = createAsyncThunk(
  'ratings/fetchDonationRatings',
  async (donationId: string, { rejectWithValue }) => {
    try {
      const response = await ratingsService.getDonationRatings(donationId);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch donation ratings'));
    }
  }
);

// Ratings slice
const ratingsSlice = createSlice({
  name: 'ratings',
  initialState,
  reducers: {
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
    updateRatingInList: (state, action: PayloadAction<Rating>) => {
      const updatedRating = action.payload;
      const updateRatingInArray = (ratings: Rating[]) => 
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
    resetRatings: () => {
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
        state.ratings = action.payload.ratings;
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
        const updateRatingInArray = (ratings: Rating[]) => 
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
        state.ratings = action.payload.ratings;
        state.filteredRatings = applyFilters(state.ratings, state.filters);
      })
      
      // Fetch Donation Ratings
      .addCase(fetchDonationRatings.fulfilled, (state, action) => {
        state.ratings = action.payload.ratings;
        state.filteredRatings = applyFilters(state.ratings, state.filters);
      });
  },
});

// Helper function to apply filters
function applyFilters(ratings: Rating[], filters: RatingFilters): Rating[] {
  let filtered = [...ratings];
  
  if (filters.rating && filters.rating > 0) {
    filtered = filtered.filter(r => r.rating && r.rating >= filters.rating!);
  }
  
  if (filters.userId) {
    filtered = filtered.filter(r => r.userId === filters.userId);
  }
  
  if (filters.donationId) {
    filtered = filtered.filter(r => r.donationId === filters.donationId);
  }
  
  if (filters.dateFrom) {
    filtered = filtered.filter(r => new Date(r.createdAt) >= new Date(filters.dateFrom!));
  }
  
  if (filters.dateTo) {
    filtered = filtered.filter(r => new Date(r.createdAt) <= new Date(filters.dateTo!));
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
