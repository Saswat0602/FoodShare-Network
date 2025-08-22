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