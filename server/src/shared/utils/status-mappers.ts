/**
 * Server-side status mapping utilities to replace multiple if-else and switch statements
 * Following best practices with object-based mapping instead of conditionals
 */

// ===== DONATION STATUS MAPPING =====
export const DONATION_STATUS_MAP = {
  ACTIVE: {
    label: 'Active',
    color: '#4CAF50',
    icon: 'gift',
    priority: 1,
    isActive: true,
  },
  CLAIMED: {
    label: 'Claimed',
    color: '#2196F3',
    icon: 'check-circle',
    priority: 2,
    isActive: false,
  },
  PICKED_UP: {
    label: 'Picked Up',
    color: '#FF9800',
    icon: 'truck',
    priority: 3,
    isActive: false,
  },
  COMPLETED: {
    label: 'Completed',
    color: '#4CAF50',
    icon: 'check-circle',
    priority: 4,
    isActive: false,
  },
  EXPIRED: {
    label: 'Expired',
    color: '#757575',
    icon: 'clock-alert',
    priority: 5,
    isActive: false,
  },
  CANCELLED: {
    label: 'Cancelled',
    color: '#F44336',
    icon: 'close-circle',
    priority: 6,
    isActive: false,
  },
} as const;

export const mapDonationStatus = (status: string) => {
  return (
    DONATION_STATUS_MAP[status as keyof typeof DONATION_STATUS_MAP] ||
    DONATION_STATUS_MAP.ACTIVE
  );
};

// ===== CLAIM STATUS MAPPING =====
export const CLAIM_STATUS_MAP = {
  PENDING: {
    label: 'Pending',
    color: '#FF9800',
    icon: 'clock-outline',
    priority: 1,
    isActive: true,
    canCancel: true,
  },
  CONFIRMED: {
    label: 'Confirmed',
    color: '#2196F3',
    icon: 'check-circle-outline',
    priority: 2,
    isActive: true,
    canCancel: true,
  },
  SCHEDULED: {
    label: 'Scheduled',
    color: '#9C27B0',
    icon: 'calendar-clock',
    priority: 3,
    isActive: true,
    canCancel: true,
  },
  IN_TRANSIT: {
    label: 'In Transit',
    color: '#673AB7',
    icon: 'truck-delivery',
    priority: 4,
    isActive: true,
    canCancel: false,
  },
  DELIVERED: {
    label: 'Delivered',
    color: '#FF5722',
    icon: 'truck-delivery',
    priority: 5,
    isActive: false,
    canCancel: false,
  },
  COMPLETED: {
    label: 'Completed',
    color: '#4CAF50',
    icon: 'check-circle',
    priority: 6,
    isActive: false,
    canCancel: false,
  },
  CANCELLED: {
    label: 'Cancelled',
    color: '#F44336',
    icon: 'close-circle',
    priority: 7,
    isActive: false,
    canCancel: false,
  },
  EXPIRED: {
    label: 'Expired',
    color: '#757575',
    icon: 'alert-circle',
    priority: 8,
    isActive: false,
    canCancel: false,
  },
} as const;

export const mapClaimStatus = (status: string) => {
  return (
    CLAIM_STATUS_MAP[status as keyof typeof CLAIM_STATUS_MAP] ||
    CLAIM_STATUS_MAP.PENDING
  );
};

// ===== PICKUP STATUS MAPPING =====
export const PICKUP_STATUS_MAP = {
  ASSIGNED: {
    label: 'Assigned',
    color: '#2196F3',
    icon: 'account-clock',
    priority: 1,
    isActive: true,
  },
  ACCEPTED: {
    label: 'Accepted',
    color: '#4CAF50',
    icon: 'check-circle',
    priority: 2,
    isActive: true,
  },
  EN_ROUTE: {
    label: 'En Route',
    color: '#FF9800',
    icon: 'truck',
    priority: 3,
    isActive: true,
  },
  ARRIVED: {
    label: 'Arrived',
    color: '#9C27B0',
    icon: 'map-marker',
    priority: 4,
    isActive: true,
  },
  PICKED_UP: {
    label: 'Picked Up',
    color: '#4CAF50',
    icon: 'check-circle',
    priority: 5,
    isActive: false,
  },
  DELIVERED: {
    label: 'Delivered',
    color: '#4CAF50',
    icon: 'truck-delivery',
    priority: 6,
    isActive: false,
  },
  COMPLETED: {
    label: 'Completed',
    color: '#4CAF50',
    icon: 'check-circle',
    priority: 7,
    isActive: false,
  },
  CANCELLED: {
    label: 'Cancelled',
    color: '#F44336',
    icon: 'close-circle',
    priority: 8,
    isActive: false,
  },
} as const;

export const mapPickupStatus = (status: string) => {
  return (
    PICKUP_STATUS_MAP[status as keyof typeof PICKUP_STATUS_MAP] ||
    PICKUP_STATUS_MAP.ASSIGNED
  );
};

// ===== USER ROLE MAPPING =====
export const USER_ROLE_MAP = {
  DONOR: {
    label: 'Donor',
    color: '#4CAF50',
    icon: 'gift',
    permissions: ['create_donation', 'manage_donations', 'view_claims'],
  },
  RECIPIENT: {
    label: 'Recipient',
    color: '#2196F3',
    icon: 'account-heart',
    permissions: ['create_claim', 'manage_claims', 'view_donations'],
  },
  VOLUNTEER: {
    label: 'Volunteer',
    color: '#FF9800',
    icon: 'hand-heart',
    permissions: ['accept_pickup', 'manage_pickups', 'view_assignments'],
  },
  ADMIN: {
    label: 'Admin',
    color: '#9C27B0',
    icon: 'shield-account',
    permissions: ['manage_users', 'view_analytics', 'moderate_content'],
  },
  MODERATOR: {
    label: 'Moderator',
    color: '#673AB7',
    icon: 'shield-check',
    permissions: ['moderate_content', 'view_reports', 'manage_flags'],
  },
} as const;

export const mapUserRole = (role: string) => {
  return (
    USER_ROLE_MAP[role as keyof typeof USER_ROLE_MAP] || USER_ROLE_MAP.RECIPIENT
  );
};

// ===== NOTIFICATION TYPE MAPPING =====
export const NOTIFICATION_TYPE_MAP = {
  DONATION_CREATED: {
    icon: 'gift',
    color: '#4CAF50',
    priority: 'MEDIUM',
    category: 'donation',
  },
  CLAIM_CREATED: {
    icon: 'check-circle',
    color: '#2196F3',
    priority: 'HIGH',
    category: 'claim',
  },
  CLAIM_CONFIRMED: {
    icon: 'check-circle',
    color: '#4CAF50',
    priority: 'HIGH',
    category: 'claim',
  },
  CLAIM_CANCELLED: {
    icon: 'close-circle',
    color: '#F44336',
    priority: 'MEDIUM',
    category: 'claim',
  },
  PICKUP_SCHEDULED: {
    icon: 'calendar-clock',
    color: '#FF9800',
    priority: 'HIGH',
    category: 'pickup',
  },
  PICKUP_COMPLETED: {
    icon: 'truck-delivery',
    color: '#4CAF50',
    priority: 'MEDIUM',
    category: 'pickup',
  },
  RATING_RECEIVED: {
    icon: 'star',
    color: '#FFC107',
    priority: 'LOW',
    category: 'rating',
  },
  ACHIEVEMENT_UNLOCKED: {
    icon: 'trophy',
    color: '#FF9800',
    priority: 'MEDIUM',
    category: 'gamification',
  },
  BADGE_EARNED: {
    icon: 'medal',
    color: '#9C27B0',
    priority: 'MEDIUM',
    category: 'gamification',
  },
} as const;

export const mapNotificationType = (type: string) => {
  return (
    NOTIFICATION_TYPE_MAP[type as keyof typeof NOTIFICATION_TYPE_MAP] || {
      icon: 'bell',
      color: '#757575',
      priority: 'LOW',
      category: 'general',
    }
  );
};

// ===== ACHIEVEMENT TYPE MAPPING =====
export const ACHIEVEMENT_TYPE_MAP = {
  FIRST_DONATION: {
    title: 'First Donation',
    description: 'Made your first donation',
    points: 50,
    icon: 'gift',
    category: 'donation',
  },
  FIRST_CLAIM: {
    title: 'First Claim',
    description: 'Made your first claim',
    points: 25,
    icon: 'check-circle',
    category: 'claim',
  },
  DONATION_STREAK_7: {
    title: 'Weekly Donor',
    description: 'Donated for 7 consecutive days',
    points: 100,
    icon: 'fire',
    category: 'streak',
  },
  DONATION_STREAK_30: {
    title: 'Monthly Donor',
    description: 'Donated for 30 consecutive days',
    points: 500,
    icon: 'fire',
    category: 'streak',
  },
  VOLUNTEER_HOURS_10: {
    title: 'Helpful Volunteer',
    description: 'Completed 10 volunteer hours',
    points: 200,
    icon: 'hand-heart',
    category: 'volunteer',
  },
  VOLUNTEER_HOURS_50: {
    title: 'Community Champion',
    description: 'Completed 50 volunteer hours',
    points: 1000,
    icon: 'trophy',
    category: 'volunteer',
  },
  PERFECT_RATING: {
    title: 'Perfect Rating',
    description: 'Maintained 5.0 rating for 10 interactions',
    points: 300,
    icon: 'star',
    category: 'rating',
  },
  FOOD_SAVER: {
    title: 'Food Saver',
    description: 'Helped save 100 lbs of food',
    points: 250,
    icon: 'leaf',
    category: 'impact',
  },
} as const;

export const mapAchievementType = (type: string) => {
  return (
    ACHIEVEMENT_TYPE_MAP[type as keyof typeof ACHIEVEMENT_TYPE_MAP] || {
      title: 'Unknown Achievement',
      description: 'Unknown achievement',
      points: 0,
      icon: 'help',
      category: 'other',
    }
  );
};

// ===== BADGE TYPE MAPPING =====
export const BADGE_TYPE_MAP = {
  EARLY_ADOPTER: {
    title: 'Early Adopter',
    description: 'Joined in the first month',
    color: '#FFD700',
    rarity: 'rare',
  },
  COMMUNITY_BUILDER: {
    title: 'Community Builder',
    description: 'Helped build the community',
    color: '#C0C0C0',
    rarity: 'uncommon',
  },
  SUSTAINABILITY_CHAMPION: {
    title: 'Sustainability Champion',
    description: 'Leading sustainability efforts',
    color: '#CD7F32',
    rarity: 'epic',
  },
  HELPER: {
    title: 'Helper',
    description: 'Always ready to help',
    color: '#4CAF50',
    rarity: 'common',
  },
  INFLUENCER: {
    title: 'Influencer',
    description: 'Influencing positive change',
    color: '#9C27B0',
    rarity: 'legendary',
  },
} as const;

export const mapBadgeType = (type: string) => {
  return (
    BADGE_TYPE_MAP[type as keyof typeof BADGE_TYPE_MAP] || {
      title: 'Unknown Badge',
      description: 'Unknown badge',
      color: '#757575',
      rarity: 'common',
    }
  );
};

// ===== URGENCY LEVEL MAPPING =====
export const URGENCY_LEVEL_MAP = {
  LOW: {
    label: 'Low',
    color: '#4CAF50',
    priority: 1,
    hoursToExpiry: 72,
  },
  MEDIUM: {
    label: 'Medium',
    color: '#FF9800',
    priority: 2,
    hoursToExpiry: 48,
  },
  HIGH: {
    label: 'High',
    color: '#F44336',
    priority: 3,
    hoursToExpiry: 24,
  },
  CRITICAL: {
    label: 'Critical',
    color: '#9C27B0',
    priority: 4,
    hoursToExpiry: 12,
  },
} as const;

export const mapUrgencyLevel = (urgency: string) => {
  return (
    URGENCY_LEVEL_MAP[urgency as keyof typeof URGENCY_LEVEL_MAP] ||
    URGENCY_LEVEL_MAP.MEDIUM
  );
};

// ===== CATEGORY MAPPING =====
export const CATEGORY_MAP = {
  FRUITS_VEGETABLES: {
    label: 'Fruits & Vegetables',
    icon: 'apple',
    color: '#4CAF50',
    requiresRefrigeration: false,
  },
  DAIRY: {
    label: 'Dairy',
    icon: 'milk',
    color: '#2196F3',
    requiresRefrigeration: true,
  },
  MEAT_POULTRY: {
    label: 'Meat & Poultry',
    icon: 'food-drumstick',
    color: '#FF5722',
    requiresRefrigeration: true,
  },
  BAKERY: {
    label: 'Bakery',
    icon: 'bread-slice',
    color: '#FF9800',
    requiresRefrigeration: false,
  },
  PREPARED_FOODS: {
    label: 'Prepared Foods',
    icon: 'food',
    color: '#9C27B0',
    requiresRefrigeration: true,
  },
  BEVERAGES: {
    label: 'Beverages',
    icon: 'cup',
    color: '#00BCD4',
    requiresRefrigeration: false,
  },
  SNACKS: {
    label: 'Snacks',
    icon: 'cookie',
    color: '#795548',
    requiresRefrigeration: false,
  },
  OTHER: {
    label: 'Other',
    icon: 'package-variant',
    color: '#757575',
    requiresRefrigeration: false,
  },
} as const;

export const mapCategory = (category: string) => {
  return (
    CATEGORY_MAP[category as keyof typeof CATEGORY_MAP] || CATEGORY_MAP.OTHER
  );
};
