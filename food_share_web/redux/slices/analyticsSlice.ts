import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { 
  AnalyticsOverview, 
  PersonalAnalytics, 
  CommunityAnalytics, 
  AnalyticsFilters,
  UserAnalytics,
  DonationAnalytics,
  ClaimAnalytics,
  RatingAnalytics,
  GeographicAnalytics,
  PerformanceMetrics
} from '../../types';
import { analyticsService } from '../../services/analyticsService';
import { getErrorMessage } from '../../utils/errorUtils';

// State interface
interface AnalyticsState {
  overview: AnalyticsOverview | null;
  personal: PersonalAnalytics | null;
  community: CommunityAnalytics | null;
  userAnalytics: UserAnalytics | null;
  donationAnalytics: DonationAnalytics | null;
  claimAnalytics: ClaimAnalytics | null;
  ratingAnalytics: RatingAnalytics | null;
  geographicAnalytics: GeographicAnalytics | null;
  performanceMetrics: PerformanceMetrics | null;
  filters: AnalyticsFilters;
  isLoading: boolean;
  error: string | null;
  timeRange: string;
  selectedMetrics: string[];
}

// Initial state
const initialState: AnalyticsState = {
  overview: null,
  personal: null,
  community: null,
  userAnalytics: null,
  donationAnalytics: null,
  claimAnalytics: null,
  ratingAnalytics: null,
  geographicAnalytics: null,
  performanceMetrics: null,
  filters: {},
  isLoading: false,
  error: null,
  timeRange: '30d',
  selectedMetrics: ['donations', 'claims', 'impact'],
};

// Async thunks
export const fetchAnalyticsOverview = createAsyncThunk(
  'analytics/fetchOverview',
  async (filters: AnalyticsFilters | undefined, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getPlatformOverview(filters);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch analytics overview'));
    }
  }
);

export const fetchPersonalAnalytics = createAsyncThunk(
  'analytics/fetchPersonal',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getPersonalAnalytics();
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch personal analytics'));
    }
  }
);

export const fetchCommunityAnalytics = createAsyncThunk(
  'analytics/fetchCommunity',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getCommunityAnalytics();
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch community analytics'));
    }
  }
);

export const fetchUserAnalytics = createAsyncThunk(
  'analytics/fetchUserAnalytics',
  async (filters: AnalyticsFilters | undefined, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getUserAnalytics(filters);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch user analytics'));
    }
  }
);

export const fetchDonationAnalytics = createAsyncThunk(
  'analytics/fetchDonationAnalytics',
  async (filters: AnalyticsFilters | undefined, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getDonationAnalytics(filters);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch donation analytics'));
    }
  }
);

export const fetchClaimAnalytics = createAsyncThunk(
  'analytics/fetchClaimAnalytics',
  async (filters: AnalyticsFilters | undefined, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getClaimAnalytics(filters);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch claim analytics'));
    }
  }
);

export const fetchRatingAnalytics = createAsyncThunk(
  'analytics/fetchRatingAnalytics',
  async (filters: AnalyticsFilters | undefined, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getRatingAnalytics(filters);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch rating analytics'));
    }
  }
);

export const fetchGeographicAnalytics = createAsyncThunk(
  'analytics/fetchGeographicAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getGeographicAnalytics();
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch geographic analytics'));
    }
  }
);

export const fetchPerformanceMetrics = createAsyncThunk(
  'analytics/fetchPerformanceMetrics',
  async (filters: AnalyticsFilters | undefined, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getPerformanceMetrics(filters);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch performance metrics'));
    }
  }
);

export const generateReport = createAsyncThunk(
  'analytics/generateReport',
  async ({ reportType, filters }: { reportType: string; filters?: AnalyticsFilters }, { rejectWithValue }) => {
    try {
      const response = await analyticsService.generateReport(reportType, filters);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to generate report'));
    }
  }
);

export const exportAnalyticsData = createAsyncThunk(
  'analytics/exportData',
  async (filters: AnalyticsFilters | undefined, { rejectWithValue }) => {
    try {
      const response = await analyticsService.exportAnalyticsData(filters);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to export analytics data'));
    }
  }
);

// Analytics slice
const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    setTimeRange: (state, action: PayloadAction<string>) => {
      state.timeRange = action.payload;
    },
    setSelectedMetrics: (state, action: PayloadAction<string[]>) => {
      state.selectedMetrics = action.payload;
    },
    setFilters: (state, action: PayloadAction<AnalyticsFilters>) => {
      state.filters = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    clearError: (state) => {
      state.error = null;
    },
    resetAnalytics: (state) => {
      return { ...initialState };
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Overview
      .addCase(fetchAnalyticsOverview.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAnalyticsOverview.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.success) {
          state.overview = action.payload.data;
        }
      })
      .addCase(fetchAnalyticsOverview.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch Personal Analytics
      .addCase(fetchPersonalAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPersonalAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.success) {
          state.personal = action.payload.data;
        }
      })
      .addCase(fetchPersonalAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch Community Analytics
      .addCase(fetchCommunityAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCommunityAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.success) {
          state.community = action.payload.data;
        }
      })
      .addCase(fetchCommunityAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch User Analytics
      .addCase(fetchUserAnalytics.fulfilled, (state, action) => {
        if (action.payload.success) {
          state.userAnalytics = action.payload.data;
        }
      })
      
      // Fetch Donation Analytics
      .addCase(fetchDonationAnalytics.fulfilled, (state, action) => {
        if (action.payload.success) {
          state.donationAnalytics = action.payload.data;
        }
      })
      
      // Fetch Claim Analytics
      .addCase(fetchClaimAnalytics.fulfilled, (state, action) => {
        if (action.payload.success) {
          state.claimAnalytics = action.payload.data;
        }
      })
      
      // Fetch Rating Analytics
      .addCase(fetchRatingAnalytics.fulfilled, (state, action) => {
        if (action.payload.success) {
          state.ratingAnalytics = action.payload.data;
        }
      })
      
      // Fetch Geographic Analytics
      .addCase(fetchGeographicAnalytics.fulfilled, (state, action) => {
        if (action.payload.success) {
          state.geographicAnalytics = action.payload.data;
        }
      })
      
      // Fetch Performance Metrics
      .addCase(fetchPerformanceMetrics.fulfilled, (state, action) => {
        if (action.payload.success) {
          state.performanceMetrics = action.payload.data;
        }
      });
  },
});

export const {
  setTimeRange,
  setSelectedMetrics,
  setFilters,
  clearFilters,
  clearError,
  resetAnalytics,
} = analyticsSlice.actions;

export default analyticsSlice.reducer;
