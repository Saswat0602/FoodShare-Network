import { User } from './user';

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  priority?: string; // Service uses priority
  title: string;
  message: string;
  data?: any;
  metadata?: any; // Service uses metadata
  actionUrl?: string; // Service uses actionUrl
  actionLabel?: string; // Service uses actionLabel
  isRead: boolean;
  isDeleted?: boolean; // Service uses isDeleted
  isPushed?: boolean; // Service uses isPushed
  pushError?: string; // Service uses pushError
  scheduledFor?: string; // Service uses scheduledFor
  createdAt: string;
  readAt?: string; // Service uses readAt
  updatedAt?: string; // Service uses updatedAt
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

// Service-specific interfaces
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