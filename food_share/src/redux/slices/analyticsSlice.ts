import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AnalyticsData, AnalyticsFilters, PersonalAnalytics, CommunityAnalytics } from '../../types';
import analyticsService from '../../services/analyticsService';

// State interface
interface AnalyticsState {
  overview: AnalyticsData | null;
  personal: PersonalAnalytics | null;
  community: CommunityAnalytics | null;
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
  filters: {},
  isLoading: false,
  error: null,
  timeRange: '30d',
  selectedMetrics: ['donations', 'claims', 'impact'],
};

// Async thunks
export const fetchAnalyticsOverview = createAsyncThunk(
  'analytics/fetchOverview',
  async (timeRange: string = '30d', { rejectWithValue }) => {
    try {
      const response = await analyticsService.getAnalyticsOverview(timeRange);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch analytics overview');
    }
  }
);

export const fetchPersonalAnalytics = createAsyncThunk(
  'analytics/fetchPersonal',
  async (timeRange: string = '30d', { rejectWithValue }) => {
    try {
      const response = await analyticsService.getPersonalAnalytics(timeRange);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch personal analytics');
    }
  }
);

export const fetchCommunityAnalytics = createAsyncThunk(
  'analytics/fetchCommunity',
  async (timeRange: string = '30d', { rejectWithValue }) => {
    try {
      const response = await analyticsService.getCommunityAnalytics(timeRange);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch community analytics');
    }
  }
);

export const fetchDonationAnalytics = createAsyncThunk(
  'analytics/fetchDonationAnalytics',
  async (filters: AnalyticsFilters = {}, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getDonationAnalytics(filters);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch donation analytics');
    }
  }
);

export const fetchClaimAnalytics = createAsyncThunk(
  'analytics/fetchClaimAnalytics',
  async (filters: AnalyticsFilters = {}, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getClaimAnalytics(filters);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch claim analytics');
    }
  }
);

export const fetchUserAnalytics = createAsyncThunk(
  'analytics/fetchUserAnalytics',
  async (filters: AnalyticsFilters = {}, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getUserAnalytics(filters);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user analytics');
    }
  }
);

export const fetchGeographicAnalytics = createAsyncThunk(
  'analytics/fetchGeographicAnalytics',
  async (filters: AnalyticsFilters = {}, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getGeographicAnalytics(filters);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch geographic analytics');
    }
  }
);

export const fetchPerformanceAnalytics = createAsyncThunk(
  'analytics/fetchPerformanceAnalytics',
  async (filters: AnalyticsFilters = {}, { rejectWithValue }) => {
    try {
      const response = await analyticsService.getPerformanceAnalytics(filters);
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
      const response = await analyticsService.generateReport(type, filters, format);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to generate analytics report');
    }
  }
);

export const exportAnalyticsData = createAsyncThunk(
  'analytics/exportData',
  async ({ type, filters, format }: { type: string; filters: AnalyticsFilters; format: string }, { rejectWithValue }) => {
    try {
      const response = await analyticsService.exportAnalyticsData(type, filters, format);
      return response;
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
        if (state.overview) {
          state.overview.donations = action.payload;
        }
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
        if (state.overview) {
          state.overview.claims = action.payload;
        }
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
        if (state.overview) {
          state.overview.users = action.payload;
        }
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
        if (state.overview) {
          state.overview.geographic = action.payload;
        }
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
        if (state.overview) {
          state.overview.performance = action.payload;
        }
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