import { User } from './auth';

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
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

// Rating & Review Types
export interface Rating {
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