export interface Match {
  id: string;
  donation: {
    id: string;
    title: string;
    description: string;
    category: string;
    urgency: string;
  };
  donor: {
    profile: { 
      firstName: string; 
      lastName: string; 
      averageRating: number;
    };
  };
  relevanceScore: { 
    score: number; 
    reasons: string[];
  };
  matchQuality: 'excellent' | 'good' | 'fair' | 'poor';
  distance: number;
}

export interface Alert {
  id: string;
  type: 'match' | 'reminder' | 'rating';
  title: string;
  description: string;
  time: string;
  icon: string;
  iconColor: string;
}

export interface Insight {
  id: string;
  icon: string;
  value: string;
  label: string;
  color: string;
}

export interface Preference {
  id: string;
  label: string;
  value: string;
  isSelected: boolean;
}

export interface MatchingPreferences {
  dietary: string[];
  categories: string[];
  maxDistance: number;
  preferredTimes: string[];
  preferredDays: string[];
}

export interface AlertSettings {
  newMatches: boolean;
  urgency: boolean;
  pickupReminders: boolean;
}

export interface MatchingResult {
  id: string;
  match: Match;
  score: number;
  timestamp: string;
}

export interface MatchingFilters {
  categories: string[];
  maxDistance: number;
  urgency: string[];
  dietary: string[];
  requiresRefrigeration?: boolean;
  requiresTransport?: boolean;
  searchQuery?: string;
  minQuantity?: number;
  maxQuantity?: number;
  verifiedDonorsOnly?: boolean;
}

export interface PersonalizedRecommendation {
  id: string;
  type: 'donation' | 'donor' | 'category';
  title: string;
  description: string;
  score: number;
}

export interface MatchingInsights {
  averageScore: number;
  totalMatches: number;
  responseTime: string;
  rating: number;
}

export interface AvailabilityAlert {
  id: string;
  type: 'urgent' | 'expiring' | 'new';
  title: string;
  description: string;
  timestamp: string;
}

export interface MatchingStats {
  totalMatches: number;
  successfulClaims: number;
  averageResponseTime: string;
  userRating: number;
}

export interface MatchingHistory {
  id: string;
  match: Match;
  status: 'claimed' | 'expired' | 'cancelled';
  timestamp: string;
}

export interface MatchingSettings {
  notifications: boolean;
  autoMatch: boolean;
  maxDistance: number;
  preferredCategories: string[];
}

export interface MatchingReport {
  period: string;
  totalMatches: number;
  successRate: number;
  averageScore: number;
  topCategories: string[];
} 