import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { Notification, NotificationFilters, NotificationStats } from '../types/notifications';

export interface NotificationPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface NotificationPreferences {
  pushNotifications: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  newDonations: boolean;
  donationUpdates: boolean;
  claimUpdates: boolean;
  pickupReminders: boolean;
  ratingNotifications: boolean;
  achievementNotifications: boolean;
  socialNotifications: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
}

class NotificationsService {
  // Get notifications
  async getNotifications(filters?: NotificationFilters): Promise<{ notifications: Notification[]; pagination: NotificationPagination }> {
    try {
      const params = new URLSearchParams();
      if (filters?.type) params.append('type', filters.type);
      if (filters?.isRead !== undefined) params.append('isRead', filters.isRead.toString());
      if (filters?.priority) params.append('priority', filters.priority);
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);

      const response = await axiosInstance.get(`${API_ENDPOINTS.NOTIFICATIONS.LIST}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting notifications:', error);
      throw error;
    }
  }

  // Mark notification as read
  async markNotificationAsRead(notificationId: string): Promise<Notification> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId));
      return response.data;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  // Mark all notifications as read
  async markAllNotificationsAsRead(): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);
      return response.data;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  // Delete notification
  async deleteNotification(notificationId: string): Promise<void> {
    try {
      await axiosInstance.delete(`/notifications/${notificationId}`);
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  // Get notification statistics
  async getNotificationStats(): Promise<NotificationStats> {
    try {
      const response = await axiosInstance.get('/notifications/stats');
      return response.data;
    } catch (error) {
      console.error('Error getting notification stats:', error);
      throw error;
    }
  }

  // Update notification preferences
  async updateNotificationPreferences(preferences: NotificationPreferences): Promise<NotificationPreferences> {
    try {
      const response = await axiosInstance.put('/notifications/preferences', preferences);
      return response.data;
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      throw error;
    }
  }

  // Get unread count
  async getUnreadCount(): Promise<{ count: number }> {
    try {
      const response = await axiosInstance.get('/notifications/unread-count');
      return response.data;
    } catch (error) {
      console.error('Error getting unread count:', error);
      throw error;
    }
  }

  // Send push notification (for testing)
  async sendTestNotification(data: { title: string; body: string; type?: string }): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post('/notifications/test', data);
      return response.data;
    } catch (error) {
      console.error('Error sending test notification:', error);
      throw error;
    }
  }
}

export const notificationsService = new NotificationsService();
export default notificationsService;
