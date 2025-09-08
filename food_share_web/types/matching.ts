export interface MatchingPreferences {
  // Category preferences
  preferredCategories?: string[];
  acceptableCategories?: string[];
  excludedCategories?: string[];
  dietaryRestrictions?: string[];
  allergens?: string[];
  dietaryInfo?: string[];

  // Location preferences
  maxDistance?: number;
  preferredLocations?: string[];
  preferredPickupTimes?: string[];
  maxPickupDelay?: number;

  // Quantity preferences
  minQuantity?: number;
  maxQuantity?: number;
  preferredQuantity?: number;

  // Requirements
  requireRefrigeration?: boolean;
  requireTransport?: boolean;
  minExpirationHours?: number;

  // Donor preferences
  preferredDonors?: string[];
  excludedDonors?: string[];
  minDonorRating?: number;

  // Urgency preferences
  urgencyPreferences?: string[];
  maxUrgency?: string;

  // Advanced preferences
  freshnessPreferences?: string[];
  quantityPreferences?: {
    min: number;
    max: number;
    unit: string;
  };
  timePreferences?: {
    preferredHours: string[];
    maxPickupDelay: number;
  };
  notificationSettings?: {
    email: boolean;
    push: boolean;
    sms: boolean;
    frequency: string;
  };
  algorithmSettings?: {
    prioritizeDistance: boolean;
    prioritizeUrgency: boolean;
    prioritizeFreshness: boolean;
    considerDonorRating: boolean;
    considerUserRating: boolean;
  };
}

export interface MatchingFilters {
  // Basic filters
  category?: string[];
  urgency?: string[];
  status?: string[];

  // Location filters
  latitude?: number;
  longitude?: number;
  radius?: number;

  // Time filters
  availableFrom?: string;
  availableUntil?: string;

  // Quantity filters
  minQuantity?: number;
  maxQuantity?: number;

  // Requirements
  requiresRefrigeration?: boolean;
  requiresTransport?: boolean;
  minExpirationHours?: number;

  // Donor filters
  minDonorRating?: number;
  verifiedDonorsOnly?: boolean;

  // Sorting
  sortBy?: 'relevance' | 'distance' | 'time' | 'quantity' | 'rating' | 'urgency';
  sortOrder?: 'asc' | 'desc';

  // Pagination
  page?: number;
  limit?: number;
}

export interface MatchLike {
  id: string;
  userId: string;
  donationId: string;
  createdAt: string;
}

export interface SavedMatch {
  id: string;
  userId: string;
  donationId: string;
  notes?: string;
  priority: 'low' | 'normal' | 'high';
  createdAt: string;
}

export interface MatchFeedback {
  id: string;
  userId: string;
  donationId: string;
  rating: number;
  feedback?: string;
  categories: string[];
  helpful?: boolean;
  createdAt: string;
}

export interface MatchInteraction {
  id: string;
  userId: string;
  donationId: string;
  interactionType: 'viewed' | 'liked' | 'saved' | 'claimed' | 'shared';
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface MatchingReport {
  id: string;
  userId: string;
  reportType: 'daily' | 'weekly' | 'monthly' | 'custom';
  period: {
    startDate: string;
    endDate: string;
  };
  data: Record<string, any>;
  format: 'json' | 'csv' | 'pdf';
  downloadUrl?: string;
  createdAt: string;
}

export interface SmartMatch {
  donation: any; // Donation type
  relevanceScore: number;
  matchQuality: 'excellent' | 'good' | 'fair' | 'poor';
  distance?: number;
  reasons: string[];
  factors: {
    category: number;
    dietary: number;
    location: number;
    urgency: number;
    quantity: number;
    timing: number;
    donor: number;
  };
}

export interface MatchingInsights {
  totalMatches: number;
  averageMatchScore: number;
  topCategories: Array<{
    category: string;
    count: number;
    percentage: number;
  }>;
  matchQualityDistribution: Array<{
    quality: string;
    count: number;
    percentage: number;
  }>;
  timeDistribution: Array<{
    hour: number;
    matches: number;
  }>;
  distanceDistribution: Array<{
    range: string;
    count: number;
  }>;
  successRate: number;
  averageResponseTime: number;
  topDonors: Array<{
    name: string;
    rating: number;
    matches: number;
  }>;
  trends: {
    weeklyGrowth: number;
    monthlyGrowth: number;
    categoryTrends: Array<{
      category: string;
      trend: 'up' | 'down' | 'stable';
      percentage: number;
    }>;
  };
}

export interface AvailabilityAlert {
  id: string;
  userId: string;
  categories: string[];
  urgency: string[];
  maxDistance: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MatchingApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}