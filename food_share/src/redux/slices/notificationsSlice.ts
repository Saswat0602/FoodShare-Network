import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Notification } from '../../types';

// Define local types for notifications
interface NotificationFilters {
  type?: string;
  isRead?: boolean;
  priority?: string;
}

interface NotificationStats {
  total: number;
  unread: number;
  read: number;
}

// State interface
interface NotificationsState {
  notifications: Notification[];
  filteredNotifications: Notification[];
  unreadCount: number;
  filters: NotificationFilters;
  stats: NotificationStats | null;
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
const initialState: NotificationsState = {
  notifications: [],
  filteredNotifications: [],
  unreadCount: 0,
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

// Notifications slice - UI only, server state handled by RTK Query
const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action: PayloadAction<NotificationFilters>) => {
      state.filters = action.payload;
      state.filteredNotifications = applyFilters(state.notifications, action.payload);
    },
    clearFilters: (state) => {
      state.filters = {};
      state.filteredNotifications = state.notifications;
    },
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.notifications.unshift(action.payload);
      state.filteredNotifications = applyFilters(state.notifications, state.filters);
      if (!action.payload.isRead) {
        state.unreadCount += 1;
      }
    },
    updateNotification: (state, action: PayloadAction<Partial<Notification> & { id: string }>) => {
      const index = state.notifications.findIndex(n => n.id === action.payload.id);
      if (index !== -1) {
        const wasRead = state.notifications[index].isRead;
        state.notifications[index] = { ...state.notifications[index], ...action.payload };
        state.filteredNotifications = applyFilters(state.notifications, state.filters);
        
        // Update unread count
        if (!wasRead && action.payload.isRead) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        } else if (wasRead && !action.payload.isRead) {
          state.unreadCount += 1;
        }
      }
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification && !notification.isRead) {
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
      
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
      state.filteredNotifications = applyFilters(state.notifications, state.filters);
    },
    incrementUnreadCount: (state) => {
      state.unreadCount += 1;
    },
    decrementUnreadCount: (state) => {
      state.unreadCount = Math.max(0, state.unreadCount - 1);
    },
    resetUnreadCount: (state) => {
      state.unreadCount = 0;
    },
    setNotifications: (state, action: PayloadAction<Notification[]>) => {
      state.notifications = action.payload;
      state.filteredNotifications = applyFilters(action.payload, state.filters);
      state.unreadCount = action.payload.filter(n => !n.isRead).length;
    },
    setNotificationStats: (state, action: PayloadAction<NotificationStats>) => {
      state.stats = action.payload;
    },
    setPagination: (state, action: PayloadAction<{ page: number; limit: number; total: number; totalPages: number }>) => {
      state.pagination = action.payload;
    },
  },
  extraReducers: () => {
    // RTK Query migration pending for notifications
  },
});

// Helper function to apply filters
const applyFilters = (notifications: Notification[], filters: NotificationFilters): Notification[] => {
  let filtered = [...notifications];
  
  // Type filter
  if (filters.type) {
    filtered = filtered.filter(notification => notification.type === filters.type);
  }
  
  // Read status filter
  if (filters.isRead !== undefined) {
    filtered = filtered.filter(notification => notification.isRead === filters.isRead);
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
  addNotification,
  updateNotification,
  removeNotification,
  incrementUnreadCount,
  decrementUnreadCount,
  resetUnreadCount,
  setNotifications,
  setNotificationStats,
  setPagination,
} = notificationsSlice.actions;

// Export reducer
export default notificationsSlice.reducer; 