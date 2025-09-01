import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { 
  Notification,
  NotificationFilters,
  NotificationStats,
  NotificationPreferences
} from '../types';

class NotificationsService {
  /**
   * Get notifications with optional filters
   */
  async getNotifications(filters?: NotificationFilters): Promise<{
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
      
      if (filters?.type) {
        params.append('type', filters.type);
      }
      
      if (filters?.isRead !== undefined) {
        params.append('isRead', filters.isRead.toString());
      }
      
      if (filters?.dateFrom) {
        params.append('dateFrom', filters.dateFrom);
      }
      
      if (filters?.dateTo) {
        params.append('dateTo', filters.dateTo);
      }
      
      if (filters?.page) {
        params.append('page', filters.page.toString());
      }
      
      if (filters?.limit) {
        params.append('limit', filters.limit.toString());
      }

      const response = await axiosInstance.get(`${API_ENDPOINTS.NOTIFICATIONS.LIST}?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }

  /**
   * Mark a notification as read
   */
  async markAsRead(notificationId: string): Promise<{ success: boolean }> {
    try {
      const response = await axiosInstance.patch(API_ENDPOINTS.NOTIFICATIONS.MARK_AS_READ(notificationId));
      return response.data;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<{ success: boolean }> {
    try {
      const response = await axiosInstance.patch(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_AS_READ);
      return response.data;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  /**
   * Delete a notification
   */
  async deleteNotification(notificationId: string): Promise<{ success: boolean }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.NOTIFICATIONS.LIST}/${notificationId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  /**
   * Get notification statistics
   */
  async getNotificationStats(): Promise<NotificationStats> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.NOTIFICATIONS.LIST}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching notification stats:', error);
      throw error;
    }
  }

  /**
   * Update notification preferences
   */
  async updateNotificationPreferences(preferences: NotificationPreferences): Promise<{ success: boolean }> {
    try {
      const response = await axiosInstance.put(`${API_ENDPOINTS.NOTIFICATIONS.LIST}/preferences`, preferences);
      return response.data;
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      throw error;
    }
  }

  /**
   * Get notification preferences
   */
  async getNotificationPreferences(): Promise<NotificationPreferences> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.NOTIFICATIONS.LIST}/preferences`);
      return response.data;
    } catch (error) {
      console.error('Error fetching notification preferences:', error);
      throw error;
    }
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(): Promise<{ count: number }> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.NOTIFICATIONS.LIST}/unread-count`);
      return response.data;
    } catch (error) {
      console.error('Error fetching unread count:', error);
      throw error;
    }
  }

  /**
   * Subscribe to push notifications (web)
   */
  async subscribeToPushNotifications(subscription: PushSubscription): Promise<{ success: boolean }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.NOTIFICATIONS.LIST}/subscribe-push`, {
        subscription: subscription.toJSON()
      });
      return response.data;
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      throw error;
    }
  }

  /**
   * Unsubscribe from push notifications (web)
   */
  async unsubscribeFromPushNotifications(): Promise<{ success: boolean }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.NOTIFICATIONS.LIST}/unsubscribe-push`);
      return response.data;
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      throw error;
    }
  }

  /**
   * Test push notification (development)
   */
  async testPushNotification(message: string): Promise<{ success: boolean }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.NOTIFICATIONS.LIST}/test-push`, { message });
      return response.data;
    } catch (error) {
      console.error('Error testing push notification:', error);
      throw error;
    }
  }
}

export const notificationsService = new NotificationsService();
export default notificationsService;
