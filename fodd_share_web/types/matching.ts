// Smart Matching Types
import { Donation, User, FoodCategory } from './index';

export interface MatchingPreferences {
  // Dietary Preferences
  dietaryRestrictions: string[];
  allergens: string[];
  dietaryInfo: string[];
  
  // Category Preferences
  preferredCategories: FoodCategory[];
  acceptableCategories: FoodCategory[];
  excludedCategories: FoodCategory[];
  
  // Location Preferences
  maxDistance: number; // in kilometers
  preferredLocations: string[];
  
  // Time Preferences
  preferredPickupTimes: string[];
  maxPickupDelay: number; // in hours
  
  // Quantity Preferences
  minQuantity: number;
  maxQuantity: number;
  preferredQuantity: number;
  
  // Quality Preferences
  minExpirationHours: number;
  requireRefrigeration: boolean;
  requireTransport: boolean;
  
  // User Preferences
  preferredDonors: string[];
  excludedDonors: string[];
  minDonorRating: number;
  
  // Urgency Preferences
  preferredUrgency: string[];
  maxUrgency: string;
}

export interface RelevanceScore {
  score: number; // 0-100
  factors: {
    categoryMatch: number;
    dietaryMatch: number;
    locationMatch: number;
    timeMatch: number;
    quantityMatch: number;
    qualityMatch: number;
    userRating: number;
    urgency: number;
  };
  reasons: string[];
}

export interface SmartMatch {
  donation: Donation & {
    donor: User;
    relevanceScore: RelevanceScore;
    distance?: number;
    estimatedPickupTime?: string;
    matchQuality: 'excellent' | 'good' | 'fair' | 'poor';
  };
}

export interface MatchingResult {
  matches: SmartMatch[];
  userType: string;
  targetRecipients: string[];
  preferences: MatchingPreferences;
  totalMatches: number;
  filters: MatchingFilters;
}

export interface MatchingFilters {
  // Basic Filters
  category?: FoodCategory[];
  urgency?: string[];
  status?: string[];
  
  // Location Filters
  latitude?: number;
  longitude?: number;
  radius?: number;
  
  // Time Filters
  availableFrom?: string;
  availableUntil?: string;
  
  // Quantity Filters
  minQuantity?: number;
  maxQuantity?: number;
  
  // Quality Filters
  requiresRefrigeration?: boolean;
  requiresTransport?: boolean;
  minExpirationHours?: number;
  
  // User Filters
  minDonorRating?: number;
  verifiedDonorsOnly?: boolean;
  
  // Sorting
  sortBy?: 'relevance' | 'distance' | 'time' | 'quantity' | 'rating' | 'urgency';
  sortOrder?: 'asc' | 'desc';
  
  // Pagination
  page?: number;
  limit?: number;
}

export interface PersonalizedRecommendation {
  donation: Donation & {
    donor: User;
    relevanceScore: RelevanceScore;
    personalizationFactors: {
      historicalPreference: number;
      categoryPreference: number;
      donorPreference: number;
      timePreference: number;
    };
  };
  insights: {
    whyRecommended: string[];
    similarToPrevious: string[];
    newOpportunity: boolean;
  };
}

export interface MatchingInsights {
  // User Behavior Analysis
  preferredCategories: FoodCategory[];
  preferredDonors: string[];
  preferredTimes: string[];
  averageQuantity: number;
  averageDistance: number;
  
  // Matching Patterns
  successfulMatches: number;
  failedMatches: number;
  averageResponseTime: number;
  claimRate: number;
  
  // Recommendations
  suggestedPreferences: Partial<MatchingPreferences>;
  improvementTips: string[];
}

export interface AvailabilityAlert {
  id: string;
  type: 'category' | 'donor' | 'location' | 'time';
  title: string;
  description: string;
  category?: FoodCategory;
  donorId?: string;
  location?: string;
  time?: string;
  priority: 'high' | 'medium' | 'low';
  isActive: boolean;
  createdAt: string;
}

export interface MatchingStats {
  // Overall Stats
  totalMatches: number;
  successfulMatches: number;
  averageMatchScore: number;
  averageResponseTime: number;
  
  // Category Stats
  categoryStats: Array<{
    category: FoodCategory;
    matches: number;
    successRate: number;
    averageScore: number;
  }>;
  
  // Time-based Stats
  timeStats: Array<{
    timeSlot: string;
    matches: number;
    successRate: number;
  }>;
  
  // Location Stats
  locationStats: Array<{
    location: string;
    matches: number;
    successRate: number;
    averageDistance: number;
  }>;
}

export interface MatchingHistory {
  id: string;
  userId: string;
  donationId: string;
  matchScore: number;
  wasClaimed: boolean;
  responseTime: number;
  feedback?: {
    rating: number;
    comment?: string;
  };
  createdAt: string;
}

export interface MatchingSettings {
  // Notification Settings
  enableAlerts: boolean;
  alertFrequency: 'immediate' | 'hourly' | 'daily';
  alertTypes: {
    newMatches: boolean;
    availabilityAlerts: boolean;
    preferenceUpdates: boolean;
  };
  
  // Matching Preferences
  autoMatch: boolean;
  minMatchScore: number;
  maxResults: number;
  
  // Privacy Settings
  sharePreferences: boolean;
  showInRecommendations: boolean;
  
  // Advanced Settings
  enableLearning: boolean;
  allowPersonalization: boolean;
}

export interface MatchingReport {
  reportId: string;
  userId: string;
  period: {
    startDate: string;
    endDate: string;
  };
  stats: MatchingStats;
  insights: MatchingInsights;
  recommendations: PersonalizedRecommendation[];
  generatedAt: string;
} 