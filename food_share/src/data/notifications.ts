import { Notification, NotificationType } from '../types';

export const dummyNotifications: Notification[] = [
  {
    id: 'notif-1',
    userId: 'charity-1',
    type: 'new_donation',
    title: 'New Donation Available',
    message: 'Fresh Organic Vegetables (15 lbs) is now available for pickup near you.',
    data: {
      donationId: 'donation-1',
      distance: '0.8 miles',
      category: 'vegetables',
    },
    isRead: false,
    createdAt: '2024-07-21T08:30:00Z',
  },
  {
    id: 'notif-2',
    userId: 'charity-1',
    type: 'donation_claimed',
    title: 'Donation Claimed Successfully',
    message: 'You have successfully claimed Artisan Bread Collection (25 loaves).',
    data: {
      donationId: 'donation-2',
      pickupId: 'pickup-1',
    },
    isRead: true,
    createdAt: '2024-07-21T10:15:00Z',
  },
  {
    id: 'notif-3',
    userId: 'volunteer-1',
    type: 'pickup_scheduled',
    title: 'New Pickup Assigned',
    message: 'You have been assigned to pickup Artisan Bread Collection from Green Valley Restaurant.',
    data: {
      pickupId: 'pickup-1',
      scheduledTime: '2024-07-22T10:00:00Z',
      pickupAddress: '456 Oak Avenue, San Francisco, CA',
    },
    isRead: false,
    createdAt: '2024-07-21T10:20:00Z',
  },
  {
    id: 'notif-4',
    userId: 'donor-1',
    type: 'pickup_started',
    title: 'Pickup Started',
    message: 'Emma Rodriguez has started the pickup for Fresh Fruits donation.',
    data: {
      pickupId: 'pickup-4',
      volunteerName: 'Emma Rodriguez',
      estimatedArrival: '10 minutes',
    },
    isRead: true,
    createdAt: '2024-07-21T14:10:00Z',
  },
  {
    id: 'notif-5',
    userId: 'charity-1',
    type: 'pickup_completed',
    title: 'Pickup Completed',
    message: 'Fresh Fruits donation has been successfully delivered to your location.',
    data: {
      pickupId: 'pickup-4',
      volunteerName: 'Emma Rodriguez',
      deliveredAt: '2024-07-21T14:20:00Z',
    },
    isRead: false,
    createdAt: '2024-07-21T14:20:00Z',
  },
  {
    id: 'notif-6',
    userId: 'volunteer-1',
    type: 'rating_received',
    title: 'New Rating Received',
    message: 'You received a 5-star rating from Hope Food Bank for your recent pickup.',
    data: {
      rating: 5,
      review: 'Excellent service! The fruits were fresh and the volunteer was very professional.',
      fromUser: 'Hope Food Bank',
    },
    isRead: false,
    createdAt: '2024-07-21T14:25:00Z',
  },
  {
    id: 'notif-7',
    userId: 'charity-2',
    type: 'new_donation',
    title: 'New Donation Available',
    message: 'Dairy Products (8 gallons) is now available for pickup near you.',
    data: {
      donationId: 'donation-3',
      distance: '1.2 miles',
      category: 'dairy',
    },
    isRead: false,
    createdAt: '2024-07-21T12:00:00Z',
  },
  {
    id: 'notif-8',
    userId: 'charity-2',
    type: 'donation_claimed',
    title: 'Donation Claimed Successfully',
    message: 'You have successfully claimed Frozen Meals (30 meals).',
    data: {
      donationId: 'donation-6',
      pickupId: 'pickup-2',
    },
    isRead: true,
    createdAt: '2024-07-21T11:30:00Z',
  },
  {
    id: 'notif-9',
    userId: 'volunteer-2',
    type: 'pickup_scheduled',
    title: 'New Pickup Assigned',
    message: 'You have been assigned to pickup Frozen Meals from Sunset Bakery.',
    data: {
      pickupId: 'pickup-2',
      scheduledTime: '2024-07-21T20:00:00Z',
      pickupAddress: '789 Pine Street, San Francisco, CA',
    },
    isRead: true,
    createdAt: '2024-07-21T11:35:00Z',
  },
  {
    id: 'notif-10',
    userId: 'donor-3',
    type: 'pickup_started',
    title: 'Pickup Started',
    message: 'David Kim has started the pickup for Dairy Products donation.',
    data: {
      pickupId: 'pickup-5',
      volunteerName: 'David Kim',
      estimatedArrival: '15 minutes',
    },
    isRead: false,
    createdAt: '2024-07-21T18:00:00Z',
  },
  {
    id: 'notif-11',
    userId: 'charity-3',
    type: 'new_donation',
    title: 'New Donation Available',
    message: 'Fresh Organic Vegetables (15 lbs) is now available for pickup near you.',
    data: {
      donationId: 'donation-1',
      distance: '1.5 miles',
      category: 'vegetables',
    },
    isRead: false,
    createdAt: '2024-07-21T08:30:00Z',
  },
  {
    id: 'notif-12',
    userId: 'charity-3',
    type: 'donation_claimed',
    title: 'Donation Claimed Successfully',
    message: 'You have successfully claimed Fresh Organic Vegetables (15 lbs).',
    data: {
      donationId: 'donation-1',
      pickupId: 'pickup-3',
    },
    isRead: true,
    createdAt: '2024-07-21T15:45:00Z',
  },
  {
    id: 'notif-13',
    userId: 'volunteer-3',
    type: 'pickup_scheduled',
    title: 'New Pickup Assigned',
    message: 'You have been assigned to pickup Fresh Organic Vegetables from Fresh Market Grocery.',
    data: {
      pickupId: 'pickup-3',
      scheduledTime: '2024-07-22T09:00:00Z',
      pickupAddress: '123 Main Street, San Francisco, CA',
    },
    isRead: false,
    createdAt: '2024-07-21T15:50:00Z',
  },
  {
    id: 'notif-14',
    userId: 'donor-1',
    type: 'verification_approved',
    title: 'Verification Approved',
    message: 'Your account verification has been approved. You can now start donating food.',
    data: {
      verifiedAt: '2024-07-20T10:00:00Z',
    },
    isRead: true,
    createdAt: '2024-07-20T10:00:00Z',
  },
  {
    id: 'notif-15',
    userId: 'charity-1',
    type: 'system_alert',
    title: 'System Maintenance',
    message: 'Scheduled maintenance will occur tonight from 2:00 AM to 4:00 AM. Some features may be temporarily unavailable.',
    data: {
      maintenanceStart: '2024-07-22T02:00:00Z',
      maintenanceEnd: '2024-07-22T04:00:00Z',
    },
    isRead: false,
    createdAt: '2024-07-21T16:00:00Z',
  },
];

// Helper functions
export const getNotificationsByUser = (userId: string): Notification[] => {
  return dummyNotifications.filter(notification => notification.userId === userId);
};

export const getNotificationsByType = (type: NotificationType): Notification[] => {
  return dummyNotifications.filter(notification => notification.type === type);
};

export const getUnreadNotifications = (userId: string): Notification[] => {
  return dummyNotifications.filter(notification => 
    notification.userId === userId && !notification.isRead
  );
};

export const getNotificationById = (id: string): Notification | undefined => {
  return dummyNotifications.find(notification => notification.id === id);
};

export const getRecentNotifications = (userId: string, limit: number = 10): Notification[] => {
  return getNotificationsByUser(userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}; 