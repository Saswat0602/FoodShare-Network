import { useState, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import notificationsService from '../services/notificationsService';

import { logger } from '../utils/logger';
import {  Notification,
  NotificationSettings,
  NotificationFilters,
} from '../types/notifications';
import { RootState } from '../redux/store';

export const useNotifications = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  // Get user notifications
  const getUserNotifications = useCallback(async (filters?: NotificationFilters): Promise<Notification[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const response = await notificationsService.getUserNotifications(filters);
      setNotifications(response.notifications);
      setPagination(response.pagination);
      return response.notifications;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get notifications';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string): Promise<Notification> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedNotification = await notificationsService.markAsRead(notificationId);
      
      // Update the notification in the local state
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, isRead: true, readAt: updatedNotification.readAt }
            : notification
        )
      );
      
      return updatedNotification;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to mark notification as read';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async (): Promise<{ message: string; updatedCount: number }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await notificationsService.markAllAsRead();
      
      // Update all notifications in the local state
      setNotifications(prev => 
        prev.map(notification => ({
          ...notification,
          isRead: true,
          readAt: new Date().toISOString(),
        }))
      );
      
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to mark all notifications as read';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get notification settings
  const getNotificationSettings = useCallback(async (): Promise<NotificationSettings> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const notificationSettings = await notificationsService.getNotificationSettings();
      setSettings(notificationSettings);
      return notificationSettings;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get notification settings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Update notification settings
  const updateNotificationSettings = useCallback(async (newSettings: Partial<NotificationSettings>): Promise<NotificationSettings> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedSettings = await notificationsService.updateNotificationSettings(newSettings);
      setSettings(updatedSettings);
      return updatedSettings;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update notification settings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Add push notification token
  const addPushToken = useCallback(async (token: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await notificationsService.addPushToken(token);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to add push token';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Remove push notification token
  const removePushToken = useCallback(async (token: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await notificationsService.removePushToken(token);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to remove push token';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get unread count
  const getUnreadCount = useCallback(async (): Promise<number> => {
    if (!user?.id) {
      return 0;
    }

    try {
      return await notificationsService.getUnreadCount();
    } catch (err: any) {
      logger.error('Failed to get unread count:', err);
      return 0;
    }
  }, [user?.id]);

  // Check for new notifications
  const hasNewNotifications = useCallback(async (): Promise<boolean> => {
    if (!user?.id) {
      return false;
    }

    try {
      return await notificationsService.hasNewNotifications();
    } catch (err: any) {
      logger.error('Failed to check for new notifications:', err);
      return false;
    }
  }, [user?.id]);

  // Get notifications by type
  const getNotificationsByType = useCallback(async (type: string, limit: number = 10): Promise<Notification[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const notifications = await notificationsService.getNotificationsByType(type, limit);
      return notifications;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get notifications by type';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get recent notifications
  const getRecentNotifications = useCallback(async (limit: number = 10): Promise<Notification[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const notifications = await notificationsService.getRecentNotifications(limit);
      return notifications;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get recent notifications';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Load initial data
  useEffect(() => {
    if (user?.id) {
      getUserNotifications();
      getNotificationSettings();
    }
  }, [user?.id, getUserNotifications, getNotificationSettings]);

  return {
    // Data
    notifications,
    settings,
    pagination,
    
    // Actions
    getUserNotifications,
    markAsRead,
    markAllAsRead,
    getNotificationSettings,
    updateNotificationSettings,
    addPushToken,
    removePushToken,
    getUnreadCount,
    hasNewNotifications,
    getNotificationsByType,
    getRecentNotifications,
    
    // State
    loading,
    error,
    clearError: () => setError(null),
  };
};
