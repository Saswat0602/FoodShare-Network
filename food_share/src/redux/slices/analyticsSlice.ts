import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AnalyticsFilters } from '../../types';
// Types will be imported from RTK Query or defined locally
interface AnalyticsOverview {
  totalDonations: number;
  totalClaims: number;
  totalUsers: number;
  totalImpact: number;
}

interface PersonalAnalytics {
  userDonations: number;
  userClaims: number;
  userImpact: number;
}

interface UserAnalytics {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
}

interface DonationAnalytics {
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
}

interface ClaimAnalytics {
  totalClaims: number;
  pendingClaims: number;
  completedClaims: number;
}

interface GeographicAnalytics {
  topRegions: Array<{ region: string; count: number }>;
  coverage: number;
}

interface PerformanceAnalytics {
  responseTime: number;
  successRate: number;
  userSatisfaction: number;
}

// State interface
export interface AnalyticsState {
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

// Removed async thunks; RTK Query is now used for server state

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
    updateOverview: (state, action: PayloadAction<Partial<AnalyticsOverview>>) => {
      if (state.overview) {
        state.overview = { ...state.overview, ...action.payload };
      }
    },
    updatePersonal: (state, action: PayloadAction<Partial<PersonalAnalytics>>) => {
      if (state.personal) {
        state.personal = { ...state.personal, ...action.payload };
      }
    },
    updateCommunity: (state, action: PayloadAction<Partial<UserAnalytics>>) => {
      if (state.community) {
        state.community = { ...state.community, ...action.payload };
      }
    },
  },
  extraReducers: () => {
    // RTK Query manages loading for server state; keep only UI reducers above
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