import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getErrorMessage } from '../../utils/errorUtils';

// Types
export interface Activity {
  id: string;
  type: 'donation' | 'claim' | 'pickup' | 'delivery' | 'rating' | 'achievement';
  title: string;
  description: string;
  timestamp: string;
  status: 'completed' | 'in_progress' | 'pending' | 'cancelled';
  location?: string;
  user?: string;
  metadata?: Record<string, unknown>;
}

interface ActivityFilters {
  type?: string;
  status?: string;
  dateRange?: {
    from: string;
    to: string;
  };
}

interface ActivityState {
  activities: Activity[];
  filteredActivities: Activity[];
  isLoading: boolean;
  error: string | null;
  filters: ActivityFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

const initialState: ActivityState = {
  activities: [],
  filteredActivities: [],
  isLoading: false,
  error: null,
  filters: {},
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    hasMore: false,
  },
};

// Async Thunks
export const fetchRecentActivity = createAsyncThunk(
  'activity/fetchRecentActivity',
  async (params: {
    page?: number;
    limit?: number;
    filters?: ActivityFilters;
  } = {}) => {
    try {
      const { page = 1, limit = 20, filters = {} } = params;
      
      // Mock data for now - replace with actual API call
      const mockActivities: Activity[] = [
        {
          id: '1',
          type: 'donation',
          title: 'Fresh Vegetables Donated',
          description: 'Donated 5 kg of fresh vegetables to the community food bank',
          timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
          status: 'completed',
          location: 'Downtown Food Bank',
          user: 'John Doe',
          metadata: { quantity: 5, unit: 'kg' }
        },
        {
          id: '2',
          type: 'claim',
          title: 'Food Claim Submitted',
          description: 'Claimed 2 kg of bread from Local Bakery donation',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
          status: 'pending',
          location: 'Local Bakery',
          user: 'Jane Smith',
          metadata: { quantity: 2, unit: 'kg' }
        },
        {
          id: '3',
          type: 'pickup',
          title: 'Successful Pickup',
          description: 'Picked up canned goods from Community Center',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hours ago
          status: 'completed',
          location: 'Community Center',
          user: 'Mike Johnson',
          metadata: { items: 12 }
        },
        {
          id: '4',
          type: 'achievement',
          title: 'First Donation Achievement',
          description: 'Unlocked the "Generous Heart" achievement for your first donation',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // 6 hours ago
          status: 'completed',
          metadata: { achievementId: 'first-donation', points: 50 }
        },
        {
          id: '5',
          type: 'rating',
          title: 'Received Rating',
          description: 'Received a 5-star rating from a grateful recipient',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(), // 8 hours ago
          status: 'completed',
          user: 'Sarah Wilson',
          metadata: { rating: 5, comment: 'Amazing fresh produce!' }
        }
      ];

      // Apply filters
      let filteredData = mockActivities;
      if (filters.type && filters.type !== 'all') {
        filteredData = filteredData.filter(activity => activity.type === filters.type);
      }
      if (filters.status) {
        filteredData = filteredData.filter(activity => activity.status === filters.status);
      }

      // Simulate pagination
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedData = filteredData.slice(startIndex, endIndex);

      return {
        activities: paginatedData,
        pagination: {
          page,
          limit,
          total: filteredData.length,
          hasMore: endIndex < filteredData.length,
        },
      };
    } catch (error: unknown) {
      throw new Error(getErrorMessage(error, 'Failed to fetch recent activity'));
    }
  }
);

export const markActivityAsRead = createAsyncThunk(
  'activity/markActivityAsRead',
  async (activityId: string) => {
    try {
      // Mock API call - replace with actual implementation
      await new Promise(resolve => setTimeout(resolve, 500));
      return activityId;
    } catch (error: unknown) {
      throw new Error(getErrorMessage(error, 'Failed to mark activity as read'));
    }
  }
);

// Slice
const activitySlice = createSlice({
  name: 'activity',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<ActivityFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
      // Apply filters to activities
      state.filteredActivities = state.activities.filter(activity => {
        if (state.filters.type && state.filters.type !== 'all' && activity.type !== state.filters.type) {
          return false;
        }
        if (state.filters.status && activity.status !== state.filters.status) {
          return false;
        }
        if (state.filters.dateRange) {
          const activityDate = new Date(activity.timestamp);
          const fromDate = new Date(state.filters.dateRange.from);
          const toDate = new Date(state.filters.dateRange.to);
          if (activityDate < fromDate || activityDate > toDate) {
            return false;
          }
        }
        return true;
      });
    },
    clearFilters: (state) => {
      state.filters = {};
      state.filteredActivities = state.activities;
    },
    addActivity: (state, action: PayloadAction<Activity>) => {
      state.activities.unshift(action.payload);
      // Re-apply filters
      state.filteredActivities = state.activities.filter(activity => {
        if (state.filters.type && state.filters.type !== 'all' && activity.type !== state.filters.type) {
          return false;
        }
        if (state.filters.status && activity.status !== state.filters.status) {
          return false;
        }
        return true;
      });
    },
    updateActivity: (state, action: PayloadAction<{ id: string; updates: Partial<Activity> }>) => {
      const { id, updates } = action.payload;
      const index = state.activities.findIndex(activity => activity.id === id);
      if (index !== -1) {
        state.activities[index] = { ...state.activities[index], ...updates };
        // Update filtered activities as well
        const filteredIndex = state.filteredActivities.findIndex(activity => activity.id === id);
        if (filteredIndex !== -1) {
          state.filteredActivities[filteredIndex] = { ...state.filteredActivities[filteredIndex], ...updates };
        }
      }
    },
    removeActivity: (state, action: PayloadAction<string>) => {
      state.activities = state.activities.filter(activity => activity.id !== action.payload);
      state.filteredActivities = state.filteredActivities.filter(activity => activity.id !== action.payload);
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Recent Activity
      .addCase(fetchRecentActivity.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchRecentActivity.fulfilled, (state, action) => {
        state.isLoading = false;
        const { activities, pagination } = action.payload;
        
        if (pagination.page === 1) {
          // Replace activities if it's the first page
          state.activities = activities;
        } else {
          // Append activities for subsequent pages
          state.activities = [...state.activities, ...activities];
        }
        
        state.filteredActivities = state.activities;
        state.pagination = pagination;
      })
      .addCase(fetchRecentActivity.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch recent activity';
      })
      // Mark Activity as Read
      .addCase(markActivityAsRead.fulfilled, (state, action) => {
        const activityId = action.payload;
        const index = state.activities.findIndex(activity => activity.id === activityId);
        if (index !== -1) {
          state.activities[index] = {
            ...state.activities[index],
            metadata: {
              ...state.activities[index].metadata,
              isRead: true,
            },
          };
        }
      });
  },
});

export const {
  setFilters,
  clearFilters,
  addActivity,
  updateActivity,
  removeActivity,
  clearError,
} = activitySlice.actions;

export default activitySlice.reducer;
