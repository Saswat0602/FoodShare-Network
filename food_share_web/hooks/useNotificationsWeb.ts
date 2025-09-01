import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import notificationsService from '../services/notificationsService';
import {
  fetchNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearError,
} from '../redux/slices/notificationsSlice';
import { NotificationFilters } from '../types/notifications';

export const useNotificationsWeb = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { notifications, unreadCount, isLoading, error, pagination } = useSelector(
    (state: RootState) => state.notifications
  );

  // Fetch notifications with filters
  const getNotifications = useCallback(
    async (filters?: NotificationFilters) => {
      return dispatch(fetchNotifications(filters || {}));
    },
    [dispatch]
  );

  // Mark notification as read
  const markAsRead = useCallback(
    async (notificationId: string) => {
      return dispatch(markNotificationAsRead(notificationId));
    },
    [dispatch]
  );

  // Mark all notifications as read
  const markAllAsRead = useCallback(
    async () => {
      return dispatch(markAllNotificationsAsRead());
    },
    [dispatch]
  );

  // Delete notification
  const deleteNotificationAction = useCallback(
    async (notificationId: string) => {
      return dispatch(deleteNotification(notificationId));
    },
    [dispatch]
  );

  // Get notification settings (service call only)
  const getNotificationSettings = useCallback(async () => {
    try {
      return await notificationsService.getNotificationPreferences();
    } catch (error: any) {
      console.error('Error getting notification settings:', error);
      throw error;
    }
  }, []);

  // Update notification settings (service call only)
  const updateNotificationSettings = useCallback(
    async (settings: Record<string, unknown>) => {
      try {
        return await notificationsService.updateNotificationPreferences(settings as any);
      } catch (error: any) {
        console.error('Error updating notification settings:', error);
        throw error;
      }
    },
    []
  );

  // Subscribe to push notifications (service call only)
  const subscribeToPushNotifications = useCallback(
    async (subscription: PushSubscription) => {
      try {
        return await notificationsService.subscribeToPushNotifications(subscription);
      } catch (error: any) {
        console.error('Error subscribing to push notifications:', error);
        throw error;
      }
    },
    []
  );

  // Unsubscribe from push notifications (service call only)
  const unsubscribeFromPushNotifications = useCallback(
    async () => {
      try {
        return await notificationsService.unsubscribeFromPushNotifications();
      } catch (error: any) {
        console.error('Error unsubscribing from push notifications:', error);
        throw error;
      }
    },
    []
  );

  // Clear error
  const clearNotificationError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    // State
    notifications,
    unreadCount,
    isLoading,
    error,
    pagination,
    loading: isLoading, // Alias for backward compatibility

    // Redux actions
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification: deleteNotificationAction,

    // Service calls
    getNotificationSettings,
    updateNotificationSettings,
    subscribeToPushNotifications,
    unsubscribeFromPushNotifications,

    // Utility actions
    clearError: clearNotificationError,
  };
};
