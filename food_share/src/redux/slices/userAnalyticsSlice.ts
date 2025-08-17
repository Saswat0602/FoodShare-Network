import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserAnalytics {
  totalDonations: number;
  totalClaims: number;
  recentActivity: Array<{
    id: string;
    type: 'donation' | 'claim';
    title: string;
    date: string;
  }>;
  isLoading: boolean;
  error: string | null;
}

const initialState: UserAnalytics = {
  totalDonations: 0,
  totalClaims: 0,
  recentActivity: [],
  isLoading: false,
  error: null,
};

const userAnalyticsSlice = createSlice({
  name: 'userAnalytics',
  initialState,
  reducers: {
    setUserAnalytics: (state, action: PayloadAction<{
      totalDonations: number;
      totalClaims: number;
      recentActivity: Array<{
        id: string;
        type: 'donation' | 'claim';
        title: string;
        date: string;
      }>;
    }>) => {
      state.totalDonations = action.payload.totalDonations;
      state.totalClaims = action.payload.totalClaims;
      state.recentActivity = action.payload.recentActivity;
      state.isLoading = false;
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearUserAnalytics: (state) => {
      state.totalDonations = 0;
      state.totalClaims = 0;
      state.recentActivity = [];
      state.isLoading = false;
      state.error = null;
    },
  },
});

export const { setUserAnalytics, setLoading, setError, clearUserAnalytics } = userAnalyticsSlice.actions;
export default userAnalyticsSlice.reducer;
