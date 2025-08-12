import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import {
  fetchNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  fetchNotificationStats,
  updateNotificationPreferences,
  setFilters,
  clearFilters,
  addNotification,
  clearError,
} from '../redux/slices/notificationsSlice';
import { NotificationFilters, Notification } from '../types';

export const useNotifications = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    notifications,
    filteredNotifications,
    unreadCount,
    filters,
    stats,
    isLoading,
    error,
    pagination,
  } = useSelector((state: RootState) => state.notifications);

  // Fetch notifications with filters
  const getNotifications = useCallback((filters?: NotificationFilters) => {
    dispatch(fetchNotifications(filters || {}));
  }, [dispatch]);

  // Mark notification as read
  const markAsRead = useCallback((notificationId: string) => {
    return dispatch(markNotificationAsRead(notificationId));
  }, [dispatch]);

  // Mark all notifications as read
  const markAllAsRead = useCallback(() => {
    return dispatch(markAllNotificationsAsRead());
  }, [dispatch]);

  // Delete notification
  const deleteNotificationAction = useCallback((notificationId: string) => {
    return dispatch(deleteNotification(notificationId));
  }, [dispatch]);

  // Get notification statistics
  const getNotificationStats = useCallback(() => {
    dispatch(fetchNotificationStats());
  }, [dispatch]);

  // Update notification preferences
  const updatePreferences = useCallback((preferences: any) => {
    return dispatch(updateNotificationPreferences(preferences));
  }, [dispatch]);

  // Set filters
  const applyFilters = useCallback((newFilters: NotificationFilters) => {
    dispatch(setFilters(newFilters));
  }, [dispatch]);

  // Clear filters
  const resetFilters = useCallback(() => {
    dispatch(clearFilters());
  }, [dispatch]);

  // Add new notification (for real-time updates)
  const addNewNotification = useCallback((notification: Notification) => {
    dispatch(addNotification(notification));
  }, [dispatch]);

  // Clear error
  const clearNotificationsError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Get unread notifications
  const getUnreadNotifications = useCallback(() => {
    return notifications.filter(notification => !notification.isRead);
  }, [notifications]);

  // Get notifications by type
  const getNotificationsByType = useCallback((type: string) => {
    return notifications.filter(notification => notification.type === type);
  }, [notifications]);

  // Auto-fetch notifications on mount
  useEffect(() => {
    if (notifications.length === 0 && !isLoading) {
      // Call dispatch directly instead of using getNotifications to prevent infinite loop
      dispatch(fetchNotifications({}));
    }
  }, [notifications.length, isLoading, dispatch]); // Remove getNotifications dependency

  return {
    // State
    notifications,
    filteredNotifications,
    unreadCount,
    filters,
    stats,
    isLoading,
    error,
    pagination,

    // Actions
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotificationAction,
    getNotificationStats,
    updatePreferences,
    applyFilters,
    resetFilters,
    addNewNotification,
    clearNotificationsError,

    // Computed values
    getUnreadNotifications,
    getNotificationsByType,
  };
};

export default useNotifications;
