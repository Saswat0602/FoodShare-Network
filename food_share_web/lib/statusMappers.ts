/**
 * Status mapping utilities to replace multiple if-else and switch statements
 * Following best practices with object-based mapping instead of conditionals
 */

// ===== DONATION STATUS MAPPING =====
export const DONATION_STATUS_MAP = {
  ACTIVE: { status: 'available', color: '#4CAF50', icon: 'gift' },
  CLAIMED: { status: 'scheduled', color: '#2196F3', icon: 'check-circle' },
  PICKED_UP: { status: 'in_progress', color: '#FF9800', icon: 'truck' },
  COMPLETED: { status: 'completed', color: '#4CAF50', icon: 'check-circle' },
  EXPIRED: { status: 'expired', color: '#757575', icon: 'clock-alert' },
  CANCELLED: { status: 'cancelled', color: '#F44336', icon: 'close-circle' },
} as const;

export const mapDonationStatus = (status: string) => {
  return DONATION_STATUS_MAP[status as keyof typeof DONATION_STATUS_MAP] || 
         DONATION_STATUS_MAP.ACTIVE;
};

// ===== CLAIM STATUS MAPPING =====
export const CLAIM_STATUS_MAP = {
  PENDING: { 
    status: 'scheduled', 
    color: '#FF9800', 
    icon: 'clock-outline',
    label: 'Pending'
  },
  CONFIRMED: { 
    status: 'scheduled', 
    color: '#2196F3', 
    icon: 'check-circle-outline',
    label: 'Confirmed'
  },
  SCHEDULED: { 
    status: 'scheduled', 
    color: '#9C27B0', 
    icon: 'calendar-clock',
    label: 'Scheduled'
  },
  IN_TRANSIT: { 
    status: 'in_progress', 
    color: '#673AB7', 
    icon: 'truck-delivery',
    label: 'In Transit'
  },
  DELIVERED: { 
    status: 'completed', 
    color: '#FF5722', 
    icon: 'truck-delivery',
    label: 'Delivered'
  },
  COMPLETED: { 
    status: 'completed', 
    color: '#4CAF50', 
    icon: 'check-circle',
    label: 'Completed'
  },
  CANCELLED: { 
    status: 'cancelled', 
    color: '#F44336', 
    icon: 'close-circle',
    label: 'Cancelled'
  },
  EXPIRED: { 
    status: 'expired', 
    color: '#757575', 
    icon: 'alert-circle',
    label: 'Expired'
  },
} as const;

export const mapClaimStatus = (status: string) => {
  return CLAIM_STATUS_MAP[status as keyof typeof CLAIM_STATUS_MAP] || 
         CLAIM_STATUS_MAP.PENDING;
};

// ===== PICKUP STATUS MAPPING =====
export const PICKUP_STATUS_MAP = {
  ASSIGNED: { status: 'scheduled', color: '#2196F3', icon: 'account-clock' },
  ACCEPTED: { status: 'scheduled', color: '#4CAF50', icon: 'check-circle' },
  EN_ROUTE: { status: 'in_progress', color: '#FF9800', icon: 'truck' },
  ARRIVED: { status: 'in_progress', color: '#9C27B0', icon: 'map-marker' },
  PICKED_UP: { status: 'completed', color: '#4CAF50', icon: 'check-circle' },
  DELIVERED: { status: 'completed', color: '#4CAF50', icon: 'truck-delivery' },
  COMPLETED: { status: 'completed', color: '#4CAF50', icon: 'check-circle' },
  CANCELLED: { status: 'cancelled', color: '#F44336', icon: 'close-circle' },
} as const;

export const mapPickupStatus = (status: string) => {
  return PICKUP_STATUS_MAP[status as keyof typeof PICKUP_STATUS_MAP] || 
         PICKUP_STATUS_MAP.ASSIGNED;
};

// ===== USER ROLE MAPPING =====
export const USER_ROLE_MAP = {
  DONOR: { label: 'Donor', color: '#4CAF50', icon: 'gift' },
  RECIPIENT: { label: 'Recipient', color: '#2196F3', icon: 'account-heart' },
  VOLUNTEER: { label: 'Volunteer', color: '#FF9800', icon: 'hand-heart' },
  ADMIN: { label: 'Admin', color: '#9C27B0', icon: 'shield-account' },
  MODERATOR: { label: 'Moderator', color: '#673AB7', icon: 'shield-check' },
} as const;

export const mapUserRole = (role: string) => {
  return USER_ROLE_MAP[role as keyof typeof USER_ROLE_MAP] || 
         USER_ROLE_MAP.RECIPIENT;
};

// ===== NOTIFICATION TYPE MAPPING =====
export const NOTIFICATION_TYPE_MAP = {
  DONATION_CREATED: { icon: 'gift', color: '#4CAF50' },
  CLAIM_CREATED: { icon: 'check-circle', color: '#2196F3' },
  CLAIM_CONFIRMED: { icon: 'check-circle', color: '#4CAF50' },
  CLAIM_CANCELLED: { icon: 'close-circle', color: '#F44336' },
  PICKUP_SCHEDULED: { icon: 'calendar-clock', color: '#FF9800' },
  PICKUP_COMPLETED: { icon: 'truck-delivery', color: '#4CAF50' },
  RATING_RECEIVED: { icon: 'star', color: '#FFC107' },
  ACHIEVEMENT_UNLOCKED: { icon: 'trophy', color: '#FF9800' },
  BADGE_EARNED: { icon: 'medal', color: '#9C27B0' },
} as const;

export const mapNotificationType = (type: string) => {
  return NOTIFICATION_TYPE_MAP[type as keyof typeof NOTIFICATION_TYPE_MAP] || 
         { icon: 'bell', color: '#757575' };
};

// ===== TIME FORMATTING =====
export const TIME_FORMAT_MAP = {
  seconds: { threshold: 60, unit: 'second', plural: 'seconds' },
  minutes: { threshold: 3600, unit: 'minute', plural: 'minutes' },
  hours: { threshold: 86400, unit: 'hour', plural: 'hours' },
  days: { threshold: 604800, unit: 'day', plural: 'days' },
  weeks: { threshold: Infinity, unit: 'week', plural: 'weeks' },
} as const;

export const formatTimeAgo = (dateString: string): string => {
  const now = new Date();
  const date = new Date(dateString);
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'Just now';
  }

  for (const [key, config] of Object.entries(TIME_FORMAT_MAP)) {
    if (diffInSeconds < config.threshold) {
      const value = Math.floor(diffInSeconds / (key === 'seconds' ? 1 : TIME_FORMAT_MAP[key === 'minutes' ? 'seconds' : key === 'hours' ? 'minutes' : 'hours'].threshold));
      const unit = value > 1 ? config.plural : config.unit;
      return `${value} ${unit} ago`;
    }
  }

  return 'Long time ago';
};

// ===== ERROR TYPE MAPPING =====
export const ERROR_TYPE_MAP = {
  NETWORK_ERROR: { 
    message: 'Network connection error', 
    color: '#F44336', 
    icon: 'wifi-off',
    retryable: true 
  },
  AUTH_ERROR: { 
    message: 'Authentication failed', 
    color: '#FF9800', 
    icon: 'lock-alert',
    retryable: false 
  },
  VALIDATION_ERROR: { 
    message: 'Invalid input data', 
    color: '#FF5722', 
    icon: 'alert-circle',
    retryable: false 
  },
  SERVER_ERROR: { 
    message: 'Server error occurred', 
    color: '#F44336', 
    icon: 'server-network-off',
    retryable: true 
  },
  NOT_FOUND: { 
    message: 'Resource not found', 
    color: '#757575', 
    icon: 'magnify-close',
    retryable: false 
  },
  PERMISSION_DENIED: { 
    message: 'Permission denied', 
    color: '#9C27B0', 
    icon: 'shield-alert',
    retryable: false 
  },
} as const;

export const mapErrorType = (error: { response?: { status: number }; code?: string; name?: string }) => {
  if (error.response?.status === 401) return ERROR_TYPE_MAP.AUTH_ERROR;
  if (error.response?.status === 403) return ERROR_TYPE_MAP.PERMISSION_DENIED;
  if (error.response?.status === 404) return ERROR_TYPE_MAP.NOT_FOUND;
  if ((error.response?.status ?? 0) >= 500) return ERROR_TYPE_MAP.SERVER_ERROR;
  if (error.code === 'NETWORK_ERROR') return ERROR_TYPE_MAP.NETWORK_ERROR;
  if (error.name === 'ValidationError') return ERROR_TYPE_MAP.VALIDATION_ERROR;
  
  return ERROR_TYPE_MAP.SERVER_ERROR;
};

// ===== URGENCY LEVEL MAPPING =====
export const URGENCY_LEVEL_MAP = {
  LOW: { 
    level: 'low', 
    color: '#4CAF50', 
    icon: 'clock-outline',
    label: 'Low',
    priority: 1
  },
  MEDIUM: { 
    level: 'medium', 
    color: '#FF9800', 
    icon: 'clock-alert-outline',
    label: 'Medium',
    priority: 2
  },
  HIGH: { 
    level: 'high', 
    color: '#FF5722', 
    icon: 'clock-fast',
    label: 'High',
    priority: 3
  },
  CRITICAL: { 
    level: 'critical', 
    color: '#F44336', 
    icon: 'clock-alert',
    label: 'Critical',
    priority: 4
  },
} as const;

export const mapUrgencyLevel = (urgency: string) => {
  return URGENCY_LEVEL_MAP[urgency as keyof typeof URGENCY_LEVEL_MAP] || 
         URGENCY_LEVEL_MAP.MEDIUM;
};

// ===== FOOD CATEGORY MAPPING =====
export const FOOD_CATEGORY_MAP = {
  FRESH_PRODUCE: { 
    category: 'fresh_produce', 
    color: '#4CAF50', 
    icon: 'leaf',
    label: 'Fresh Produce'
  },
  DAIRY: { 
    category: 'dairy', 
    color: '#2196F3', 
    icon: 'cup',
    label: 'Dairy'
  },
  MEAT_POULTRY: { 
    category: 'meat_poultry', 
    color: '#FF5722', 
    icon: 'food-drumstick',
    label: 'Meat & Poultry'
  },
  BAKERY: { 
    category: 'bakery', 
    color: '#FF9800', 
    icon: 'bread-slice',
    label: 'Bakery'
  },
  PREPARED_FOODS: { 
    category: 'prepared_foods', 
    color: '#9C27B0', 
    icon: 'food',
    label: 'Prepared Foods'
  },
  PACKAGED_GOODS: { 
    category: 'packaged_goods', 
    color: '#607D8B', 
    icon: 'package-variant',
    label: 'Packaged Goods'
  },
  BEVERAGES: { 
    category: 'beverages', 
    color: '#00BCD4', 
    icon: 'cup-water',
    label: 'Beverages'
  },
  FROZEN_FOODS: { 
    category: 'frozen_foods', 
    color: '#03A9F4', 
    icon: 'snowflake',
    label: 'Frozen Foods'
  },
  CANNED_GOODS: { 
    category: 'canned_goods', 
    color: '#795548', 
    icon: 'can',
    label: 'Canned Goods'
  },
  OTHER: { 
    category: 'other', 
    color: '#757575', 
    icon: 'food-fork-drink',
    label: 'Other'
  },
} as const;

export const mapCategory = (category: string) => {
  return FOOD_CATEGORY_MAP[category as keyof typeof FOOD_CATEGORY_MAP] || 
         FOOD_CATEGORY_MAP.OTHER;
};
