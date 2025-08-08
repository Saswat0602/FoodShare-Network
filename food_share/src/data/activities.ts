import { DonationStatus, ClaimStatus, PickupStatus } from '../types';

// Status color mapping for different entity types
export const getStatusColor = (status: string): string => {
  const statusLower = status.toLowerCase();
  
  // Donation status colors
  if (statusLower === 'available') return '#4CAF50';
  if (statusLower === 'claimed') return '#2196F3';
  if (statusLower === 'picked_up') return '#FF9800';
  if (statusLower === 'delivered') return '#4CAF50';
  if (statusLower === 'expired') return '#F44336';
  if (statusLower === 'cancelled') return '#9E9E9E';
  
  // Claim status colors
  if (statusLower === 'pending') return '#FF9800';
  if (statusLower === 'confirmed') return '#2196F3';
  if (statusLower === 'scheduled') return '#9C27B0';
  if (statusLower === 'in_transit') return '#FF5722';
  if (statusLower === 'delivered') return '#4CAF50';
  if (statusLower === 'completed') return '#4CAF50';
  if (statusLower === 'cancelled') return '#F44336';
  if (statusLower === 'expired') return '#F44336';
  
  // Pickup status colors
  if (statusLower === 'assigned') return '#2196F3';
  if (statusLower === 'accepted') return '#4CAF50';
  if (statusLower === 'en_route') return '#FF9800';
  if (statusLower === 'arrived') return '#9C27B0';
  if (statusLower === 'picked_up') return '#4CAF50';
  if (statusLower === 'delivered') return '#4CAF50';
  if (statusLower === 'completed') return '#4CAF50';
  if (statusLower === 'cancelled') return '#F44336';
  
  // Default color for unknown status
  return '#757575';
};

// Status icon mapping for different entity types
export const getStatusIcon = (status: string): string => {
  const statusLower = status.toLowerCase();
  
  // Donation status icons
  if (statusLower === 'available') return 'gift';
  if (statusLower === 'claimed') return 'check-circle';
  if (statusLower === 'picked_up') return 'truck';
  if (statusLower === 'delivered') return 'check';
  if (statusLower === 'expired') return 'clock-o';
  if (statusLower === 'cancelled') return 'times-circle';
  
  // Claim status icons
  if (statusLower === 'pending') return 'clock-o';
  if (statusLower === 'confirmed') return 'check-circle';
  if (statusLower === 'scheduled') return 'calendar';
  if (statusLower === 'in_transit') return 'truck';
  if (statusLower === 'delivered') return 'check';
  if (statusLower === 'completed') return 'check-circle';
  if (statusLower === 'cancelled') return 'times-circle';
  if (statusLower === 'expired') return 'clock-o';
  
  // Pickup status icons
  if (statusLower === 'assigned') return 'user-plus';
  if (statusLower === 'accepted') return 'check-circle';
  if (statusLower === 'en_route') return 'truck';
  if (statusLower === 'arrived') return 'map-marker';
  if (statusLower === 'picked_up') return 'check';
  if (statusLower === 'delivered') return 'check-circle';
  if (statusLower === 'completed') return 'check-circle';
  if (statusLower === 'cancelled') return 'times-circle';
  
  // Default icon for unknown status
  return 'question-circle';
};

// Activity types for recent activities
export interface Activity {
  id: string;
  type: 'donation' | 'claim' | 'pickup' | 'rating' | 'achievement';
  title: string;
  description: string;
  status: string;
  timestamp: string;
  userId?: string;
  userName?: string;
  relatedId?: string;
  icon?: string;
}

// Mock function to get recent activities (this should be replaced with real API call)
export const getRecentActivities = async (): Promise<Activity[]> => {
  // This should be replaced with a real API call to fetch recent activities
  // For now, returning empty array - the real data should come from useRealTimeData hook
  return [];
};

// Activity type colors
export const getActivityTypeColor = (type: string): string => {
  switch (type) {
    case 'donation': return '#4CAF50';
    case 'claim': return '#2196F3';
    case 'pickup': return '#FF9800';
    case 'rating': return '#FFC107';
    case 'achievement': return '#9C27B0';
    default: return '#757575';
  }
};

// Activity type icons
export const getActivityTypeIcon = (type: string): string => {
  switch (type) {
    case 'donation': return 'gift';
    case 'claim': return 'check-circle';
    case 'pickup': return 'truck';
    case 'rating': return 'star';
    case 'achievement': return 'trophy';
    default: return 'circle';
  }
};
