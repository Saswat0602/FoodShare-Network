import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Notification, NotificationFilters, NotificationStats, NotificationPreferences } from '../../types';
import { notificationsService } from '../../services/notificationsService';
import { getErrorMessage } from '../../utils/errorUtils';

// State interface
interface NotificationsState {
  notifications: Notification[];
  filteredNotifications: Notification[];
  unreadCount: number;
  filters: NotificationFilters;
  stats: NotificationStats | null;
  preferences: NotificationPreferences | null;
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
  preferences: null,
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
export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async (filters: NotificationFilters = {}, { rejectWithValue }) => {
    try {
      const response = await notificationsService.getNotifications(filters);
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch notifications'));
    }
  }
);

export const markNotificationAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (notificationId: string, { rejectWithValue }) => {
    try {
      await notificationsService.markAsRead(notificationId);
      return notificationId;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to mark notification as read'));
    }
  }
);

export const markAllNotificationsAsRead = createAsyncThunk(
  'notifications/markAllAsRead',
  async (_, { rejectWithValue }) => {
    try {
      await notificationsService.markAllAsRead();
      return;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to mark all notifications as read'));
    }
  }
);

export const deleteNotification = createAsyncThunk(
  'notifications/deleteNotification',
  async (notificationId: string, { rejectWithValue }) => {
    try {
      await notificationsService.deleteNotification(notificationId);
      return notificationId;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to delete notification'));
    }
  }
);

export const fetchNotificationStats = createAsyncThunk(
  'notifications/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsService.getNotificationStats();
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch notification stats'));
    }
  }
);

export const updateNotificationPreferences = createAsyncThunk(
  'notifications/updatePreferences',
  async (preferences: NotificationPreferences, { rejectWithValue }) => {
    try {
      await notificationsService.updateNotificationPreferences(preferences);
      return preferences;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to update notification preferences'));
    }
  }
);

export const fetchNotificationPreferences = createAsyncThunk(
  'notifications/fetchPreferences',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsService.getNotificationPreferences();
      return response;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch notification preferences'));
    }
  }
);

export const fetchUnreadCount = createAsyncThunk(
  'notifications/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsService.getUnreadCount();
      return response.count;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch unread count'));
    }
  }
);

// Notifications slice
const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<NotificationFilters>) => {
      state.filters = action.payload;
      // Apply filters to current notifications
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
    removeNotification: (state, action: PayloadAction<string>) => {
      const notificationIndex = state.notifications.findIndex(n => n.id === action.payload);
      if (notificationIndex !== -1) {
        const notification = state.notifications[notificationIndex];
        if (!notification.isRead) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        state.notifications.splice(notificationIndex, 1);
        state.filteredNotifications = applyFilters(state.notifications, state.filters);
      }
    },
    updateNotificationStatus: (state, action: PayloadAction<{ id: string; isRead: boolean }>) => {
      const { id, isRead } = action.payload;
      const notification = state.notifications.find(n => n.id === id);
      if (notification) {
        const wasUnread = !notification.isRead;
        notification.isRead = isRead;
        
        if (wasUnread && isRead) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        } else if (!wasUnread && !isRead) {
          state.unreadCount += 1;
        }
      }
      state.filteredNotifications = applyFilters(state.notifications, state.filters);
    },
    clearError: (state) => {
      state.error = null;
    },
    resetNotifications: () => {
      return { ...initialState };
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Notifications
      .addCase(fetchNotifications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notifications = action.payload.notifications;
        state.filteredNotifications = applyFilters(action.payload.notifications, state.filters);
        state.pagination = action.payload.pagination;
        state.unreadCount = action.payload.notifications.filter(n => !n.isRead).length;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Mark as Read
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const notification = state.notifications.find(n => n.id === action.payload);
        if (notification && !notification.isRead) {
          notification.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        state.filteredNotifications = applyFilters(state.notifications, state.filters);
      })
      
      // Mark All as Read
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.notifications.forEach(notification => {
          notification.isRead = true;
        });
        state.unreadCount = 0;
        state.filteredNotifications = applyFilters(state.notifications, state.filters);
      })
      
      // Delete Notification
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const notificationIndex = state.notifications.findIndex(n => n.id === action.payload);
        if (notificationIndex !== -1) {
          const notification = state.notifications[notificationIndex];
          if (!notification.isRead) {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
          state.notifications.splice(notificationIndex, 1);
          state.filteredNotifications = applyFilters(state.notifications, state.filters);
        }
      })
      
      // Fetch Stats
      .addCase(fetchNotificationStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })
      
      // Update Preferences
      .addCase(updateNotificationPreferences.fulfilled, (state, action) => {
        state.preferences = action.payload;
      })
      
      // Fetch Preferences
      .addCase(fetchNotificationPreferences.fulfilled, (state, action) => {
        state.preferences = action.payload;
      })
      
      // Fetch Unread Count
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      });
  },
});

// Helper function to apply filters
function applyFilters(notifications: Notification[], filters: NotificationFilters): Notification[] {
  let filtered = [...notifications];
  
  if (filters.type) {
    filtered = filtered.filter(n => n.type === filters.type);
  }
  
  if (filters.isRead !== undefined) {
    filtered = filtered.filter(n => n.isRead === filters.isRead);
  }
  
  if (filters.dateFrom) {
    filtered = filtered.filter(n => new Date(n.createdAt) >= new Date(filters.dateFrom!));
  }
  
  if (filters.dateTo) {
    filtered = filtered.filter(n => new Date(n.createdAt) <= new Date(filters.dateTo!));
  }
  
  return filtered;
}

export const {
  setFilters,
  clearFilters,
  addNotification,
  removeNotification,
  updateNotificationStatus,
  clearError,
  resetNotifications,
} = notificationsSlice.actions;

export default notificationsSlice.reducer;
