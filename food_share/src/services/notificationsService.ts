import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';

// Types
export interface Notification {
  id: string;
  userId: string;
  type: string;
  priority: string;
  title: string;
  message: string;
  data?: any;
  metadata?: any;
  actionUrl?: string;
  actionLabel?: string;
  isRead: boolean;
  isDeleted: boolean;
  isPushed: boolean;
  pushError?: string;
  scheduledFor?: string;
  createdAt: string;
  readAt?: string;
}

export interface NotificationSettings {
  id: string;
  userId: string;
  pushEnabled: boolean;
  pushTokens: string[];
  emailEnabled: boolean;
  emailFrequency: string;
  smsEnabled: boolean;
  newDonations: boolean;
  pickupReminders: boolean;
  ratings: boolean;
  systemMessages: boolean;
  marketing: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationFilters {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
  type?: string;
}

// Notifications Service Class
class NotificationsService {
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
      const params = new URLSearchParams();
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.unreadOnly) params.append('unreadOnly', filters.unreadOnly.toString());
      if (filters?.type) params.append('type', filters.type);

      const response = await axiosInstance.get<{
        notifications: Notification[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>(`${API_ENDPOINTS.NOTIFICATIONS.LIST}?${params.toString()}`);
      
      return response.data;
    } catch (error: any) {
      console.error('Failed to get user notifications:', error);
      throw error;
    }
  }

  // Mark notification as read
  async markAsRead(notificationId: string): Promise<Notification> {
    try {
      const response = await axiosInstance.put<Notification>(
        API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId)
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to mark notification as read:', error);
      throw error;
    }
  }

  // Mark all notifications as read
  async markAllAsRead(): Promise<{ message: string; updatedCount: number }> {
    try {
      const response = await axiosInstance.put<{ message: string; updatedCount: number }>(
        API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to mark all notifications as read:', error);
      throw error;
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
      console.error('Failed to get notification settings:', error);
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
      console.error('Failed to update notification settings:', error);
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
      console.error('Failed to add push token:', error);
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
      console.error('Failed to remove push token:', error);
      throw error;
    }
  }

  // Helper method to get unread notifications count
  async getUnreadCount(): Promise<number> {
    try {
      const response = await this.getUserNotifications({ unreadOnly: true, limit: 1 });
      return response.pagination.total;
    } catch (error: any) {
      console.error('Failed to get unread count:', error);
      return 0;
    }
  }

  // Helper method to check if user has new notifications
  async hasNewNotifications(): Promise<boolean> {
    try {
      const unreadCount = await this.getUnreadCount();
      return unreadCount > 0;
    } catch (error: any) {
      console.error('Failed to check for new notifications:', error);
      return false;
    }
  }

  // Helper method to get notifications by type
  async getNotificationsByType(type: string, limit: number = 10): Promise<Notification[]> {
    try {
      const response = await this.getUserNotifications({ type, limit });
      return response.notifications;
    } catch (error: any) {
      console.error('Failed to get notifications by type:', error);
      throw error;
    }
  }

  // Helper method to get recent notifications
  async getRecentNotifications(limit: number = 10): Promise<Notification[]> {
    try {
      const response = await this.getUserNotifications({ limit });
      return response.notifications;
    } catch (error: any) {
      console.error('Failed to get recent notifications:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const notificationsService = new NotificationsService();
export default notificationsService;
