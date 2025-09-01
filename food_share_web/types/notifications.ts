import { User } from './user';

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

export type NotificationType = 
  | 'new_donation'
  | 'donation_claimed'
  | 'pickup_scheduled'
  | 'pickup_started'
  | 'pickup_completed'
  | 'rating_received'
  | 'verification_approved'
  | 'verification_rejected'
  | 'system_alert';

// Notification Filters
export interface NotificationFilters {
  type?: NotificationType;
  isRead?: boolean;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

// Notification Stats
export interface NotificationStats {
  totalNotifications: number;
  unreadCount: number;
  readCount: number;
  notificationsByType: Record<NotificationType, number>;
  recentActivity: Notification[];
}

// Notification Preferences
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

// Rating & Review Types (Legacy - use ratings.ts instead)
export interface NotificationRating {
  id: string;
  fromUserId: string;
  fromUser: User;
  toUserId: string;
  toUser: User;
  donationId?: string;
  pickupId?: string;
  rating: number;
  review?: string;
  photos?: string[];
  createdAt: string;
} 