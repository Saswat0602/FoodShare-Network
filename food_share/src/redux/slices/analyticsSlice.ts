import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AnalyticsFilters } from '../../types';
import analyticsService, { 
  AnalyticsOverview, 
  PersonalAnalytics, 
  UserAnalytics,
  DonationAnalytics,
  ClaimAnalytics,
  GeographicAnalytics,
  PerformanceAnalytics
} from '../../services/analyticsService';

// State interface
interface AnalyticsState {
  overview: AnalyticsOverview | null;
  personal: PersonalAnalytics | null;
  community: UserAnalytics | null;
  donations: DonationAnalytics | null;
  claims: ClaimAnalytics | null;
  users: UserAnalytics | null;
  geographic: GeographicAnalytics | null;
  performance: PerformanceAnalytics | null;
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
  donations: null,
  claims: null,
  users: null,
  geographic: null,
  performance: null,
  filters: {},
  isLoading: false,
  error: null,
  timeRange: '30d',
  selectedMetrics: ['donations', 'claims', 'impact'],
};

// Async thunks
export const fetchAnalyticsOverview = createAsyncThunk(
  'analytics/fetchOverview',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getOverview();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch analytics overview');
    }
  }
);

export const fetchPersonalAnalytics = createAsyncThunk(
  'analytics/fetchPersonal',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getPersonalAnalytics();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch personal analytics');
    }
  }
);

export const fetchCommunityAnalytics = createAsyncThunk(
  'analytics/fetchCommunity',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getUserAnalytics();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch community analytics');
    }
  }
);

export const fetchDonationAnalytics = createAsyncThunk(
  'analytics/fetchDonationAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getDonationAnalytics();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch donation analytics');
    }
  }
);

export const fetchClaimAnalytics = createAsyncThunk(
  'analytics/fetchClaimAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getClaimAnalytics();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch claim analytics');
    }
  }
);

export const fetchUserAnalytics = createAsyncThunk(
  'analytics/fetchUserAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getUserAnalytics();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user analytics');
    }
  }
);

export const fetchGeographicAnalytics = createAsyncThunk(
  'analytics/fetchGeographicAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getGeographicAnalytics();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch geographic analytics');
    }
  }
);

export const fetchPerformanceAnalytics = createAsyncThunk(
  'analytics/fetchPerformanceAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getPerformanceAnalytics();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch performance analytics');
    }
  }
);

export const generateAnalyticsReport = createAsyncThunk(
  'analytics/generateReport',
  async ({ type, filters, format }: { type: string; filters: AnalyticsFilters; format: string }, { rejectWithValue }) => {
    try {
      // For now, return a mock response since generateReport doesn't exist
      return { type, filters, format, data: {} };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to generate analytics report');
    }
  }
);

export const exportAnalyticsData = createAsyncThunk(
  'analytics/exportData',
  async ({ type, filters, format }: { type: string; filters: AnalyticsFilters; format: string }, { rejectWithValue }) => {
    try {
      // For now, return a mock response since exportAnalyticsData doesn't exist
      return { type, filters, format, data: {} };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to export analytics data');
    }
  }
);

// Analytics slice
const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action: PayloadAction<AnalyticsFilters>) => {
      state.filters = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    setTimeRange: (state, action: PayloadAction<string>) => {
      state.timeRange = action.payload;
    },
    setSelectedMetrics: (state, action: PayloadAction<string[]>) => {
      state.selectedMetrics = action.payload;
    },
    updateOverview: (state, action: PayloadAction<Partial<AnalyticsData>>) => {
      if (state.overview) {
        state.overview = { ...state.overview, ...action.payload };
      }
    },
    updatePersonal: (state, action: PayloadAction<Partial<PersonalAnalytics>>) => {
      if (state.personal) {
        state.personal = { ...state.personal, ...action.payload };
      }
    },
    updateCommunity: (state, action: PayloadAction<Partial<CommunityAnalytics>>) => {
      if (state.community) {
        state.community = { ...state.community, ...action.payload };
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch analytics overview
    builder
      .addCase(fetchAnalyticsOverview.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAnalyticsOverview.fulfilled, (state, action) => {
        state.isLoading = false;
        state.overview = action.payload;
      })
      .addCase(fetchAnalyticsOverview.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch personal analytics
    builder
      .addCase(fetchPersonalAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPersonalAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.personal = action.payload;
      })
      .addCase(fetchPersonalAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch community analytics
    builder
      .addCase(fetchCommunityAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCommunityAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.community = action.payload;
      })
      .addCase(fetchCommunityAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch donation analytics
    builder
      .addCase(fetchDonationAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDonationAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.donations = action.payload;
      })
      .addCase(fetchDonationAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch claim analytics
    builder
      .addCase(fetchClaimAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchClaimAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.claims = action.payload;
      })
      .addCase(fetchClaimAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch user analytics
    builder
      .addCase(fetchUserAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.users = action.payload;
      })
      .addCase(fetchUserAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch geographic analytics
    builder
      .addCase(fetchGeographicAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchGeographicAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.geographic = action.payload;
      })
      .addCase(fetchGeographicAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch performance analytics
    builder
      .addCase(fetchPerformanceAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPerformanceAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.performance = action.payload;
      })
      .addCase(fetchPerformanceAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Generate analytics report
    builder
      .addCase(generateAnalyticsReport.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(generateAnalyticsReport.fulfilled, (state, action) => {
        state.isLoading = false;
        // Handle report generation success
      })
      .addCase(generateAnalyticsReport.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Export analytics data
    builder
      .addCase(exportAnalyticsData.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(exportAnalyticsData.fulfilled, (state, action) => {
        state.isLoading = false;
        // Handle export success
      })
      .addCase(exportAnalyticsData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const {
  clearError,
  setFilters,
  clearFilters,
  setTimeRange,
  setSelectedMetrics,
  updateOverview,
  updatePersonal,
  updateCommunity,
} = analyticsSlice.actions;

// Export reducer
export default analyticsSlice.reducer; 