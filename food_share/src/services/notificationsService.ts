import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';
import { ParamBuilder } from '../utils/paramBuilder';

import { logger } from '../utils/logger';
import { Notification,
  NotificationSettings,
  NotificationFilters
} from '../types/notifications';

// Notifications Service Class
class NotificationsService {
  // Security validation helper
  private validateAuth(): void {
    // This should be handled by the axios interceptor, but adding extra validation
    // Note: In React Native, we don't have localStorage, so we rely on the axios interceptor
    // which should handle token management through AsyncStorage or similar
  }

  // Error handling wrapper
  private handleError(error: any, operation: string): never {
    logger.error(`Error in ${operation}:`, error);
    
    if (error.response?.status === 401) {
      throw new Error('Unauthorized access. Please login again.');
    } else if (error.response?.status === 403) {
      throw new Error('Access denied. Please check your permissions.');
    } else if (error.response?.status === 404) {
      throw new Error('Resource not found.');
    } else if (error.response?.status === 422) {
      throw new Error('Invalid data provided.');
    } else if (error.response?.status >= 500) {
      throw new Error('Server error. Please try again later.');
    } else if (error.code === 'NETWORK_ERROR') {
      throw new Error('Network error. Please check your connection.');
    }
    
    throw error;
  }

  // Get user notifications
  async getUserNotifications(filters?: NotificationFilters): Promise<{
    notifications: Notification[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    try {
      this.validateAuth();
      const booleanFields = ['unreadOnly'];
      const mappings = ParamBuilder.createMappings(filters || {}, [], booleanFields);
      const params = ParamBuilder.buildParams(filters || {}, mappings);

      const response = await axiosInstance.get<{
        notifications: Notification[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>(`${API_ENDPOINTS.NOTIFICATIONS.LIST}?${params.toString()}`);
      
      if (!response.data) {
        throw new Error('Invalid response from server');
      }
      
      return response.data;
    } catch (error: any) {
      this.handleError(error, 'getUserNotifications');
    }
  }

  // Mark notification as read
  async markAsRead(notificationId: string): Promise<Notification> {
    try {
      this.validateAuth();
      const response = await axiosInstance.put<Notification>(
        API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId)
      );
      
      if (!response.data) {
        throw new Error('Invalid response from server');
      }
      
      return response.data;
    } catch (error: any) {
      this.handleError(error, 'markAsRead');
    }
  }

  // Mark all notifications as read
  async markAllAsRead(): Promise<{ message: string; updatedCount: number }> {
    try {
      this.validateAuth();
      const response = await axiosInstance.put<{ message: string; updatedCount: number }>(
        API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ
      );
      
      if (!response.data) {
        throw new Error('Invalid response from server');
      }
      
      return response.data;
    } catch (error: any) {
      this.handleError(error, 'markAllAsRead');
    }
  }

  // Get notification settings
  async getNotificationSettings(): Promise<NotificationSettings> {
    try {
      const response = await axiosInstance.get<NotificationSettings>(
        API_ENDPOINTS.NOTIFICATIONS.SETTINGS
      );
      return response.data;
    } catch (error: any) {
      logger.error('Failed to get notification settings:', error);
      throw error;
    }
  }

  // Update notification settings
  async updateNotificationSettings(settings: Partial<NotificationSettings>): Promise<NotificationSettings> {
    try {
      const response = await axiosInstance.put<NotificationSettings>(
        API_ENDPOINTS.NOTIFICATIONS.UPDATE_SETTINGS,
        settings
      );
      return response.data;
    } catch (error: any) {
      logger.error('Failed to update notification settings:', error);
      throw error;
    }
  }

  // Add push notification token
  async addPushToken(token: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.NOTIFICATIONS.ADD_PUSH_TOKEN,
        { token }
      );
      return response.data;
    } catch (error: any) {
      logger.error('Failed to add push token:', error);
      throw error;
    }
  }

  // Remove push notification token
  async removePushToken(token: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.NOTIFICATIONS.REMOVE_PUSH_TOKEN,
        { token }
      );
      return response.data;
    } catch (error: any) {
      logger.error('Failed to remove push token:', error);
      throw error;
    }
  }

  // Helper method to get unread notifications count
  async getUnreadCount(): Promise<number> {
    try {
      const response = await this.getUserNotifications({ unreadOnly: true, limit: 1 });
      return response.pagination.total;
    } catch (error: any) {
      logger.error('Failed to get unread count:', error);
      return 0;
    }
  }

  // Helper method to check if user has new notifications
  async hasNewNotifications(): Promise<boolean> {
    try {
      const unreadCount = await this.getUnreadCount();
      return unreadCount > 0;
    } catch (error: any) {
      logger.error('Failed to check for new notifications:', error);
      return false;
    }
  }

  // Helper method to get notifications by type
  async getNotificationsByType(type: string, limit: number = 10): Promise<Notification[]> {
    try {
      const response = await this.getUserNotifications({ type, limit });
      return response.notifications;
    } catch (error: any) {
      logger.error('Failed to get notifications by type:', error);
      throw error;
    }
  }

  // Helper method to get recent notifications
  async getRecentNotifications(limit: number = 10): Promise<Notification[]> {
    try {
      const response = await this.getUserNotifications({ limit });
      return response.notifications;
    } catch (error: any) {
      logger.error('Failed to get recent notifications:', error);
      throw error;
    }
  }
}

export default new NotificationsService();
