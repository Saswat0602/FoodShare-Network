import { User } from './user';

export interface UserAnalytics {
  totalDonations: number;
  totalClaims: number;
  totalVolunteerHours: number;
  totalPeopleHelped: number;
  totalCarbonSaved: number;
  impactScore: number;
  currentDonationStreak: number;
  totalImpact: {
    foodWastePrevented: number;
    peopleFed: number;
    carbonFootprintReduced: number;
  };
  monthlyStats: {
    donations: number;
    claims: number;
    volunteerHours: number;
  };
  achievements: Achievement[];
  badges: Badge[];
  streaks: Streak[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  points: number;
  unlockedAt?: string;
  progress?: number;
  maxProgress?: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  rarity: string;
  awardedAt?: string;
}

export interface Streak {
  id: string;
  type: string;
  currentCount: number;
  longestCount: number;
  lastActivity: string;
  nextMilestone: number;
}

export interface ImpactStat {
  id: string;
  type: string;
  value: number;
  unit: string;
  description: string;
  date: string;
}

export interface AnalyticsFilters {
  startDate?: string;
  endDate?: string;
  category?: string;
  type?: string;
  groupBy?: 'day' | 'week' | 'month' | 'year';
}

export interface AnalyticsResponse {
  analytics: UserAnalytics;
  trends: {
    donations: number[];
    claims: number[];
    impact: number[];
    dates: string[];
  };
  insights: {
    topCategories: Array<{ category: string; count: number }>;
    peakActivity: string;
    improvementAreas: string[];
  };
}

export interface AnalyticsData {
  userAnalytics: UserAnalytics;
  communityAnalytics: CommunityAnalytics;
  personalAnalytics: PersonalAnalytics;
}

export interface PersonalAnalytics {
  totalDonations: number;
  totalClaims: number;
  totalVolunteerHours: number;
  impactScore: number;
  achievements: Achievement[];
  totalImpact: number;
  averageRating: number;
  completionRate: number;
  responseTime: number;
  badges: string[];
  streaks: {
    current: number;
    longest: number;
  };
}

// Service-specific analytics interfaces
export interface AnalyticsOverview {
  totalDonations: number;
  totalClaims: number;
  totalUsers: number;
  totalImpact: number;
  recentActivity: {
    donations: number;
    claims: number;
    newUsers: number;
  };
}

export interface CommunityAnalytics {
  totalUsers: number;
  activeUsers: number;
  topDonors: Array<{
    userId: string;
    name: string;
    donations: number;
    impact: number;
  }>;
  topRecipients: Array<{
    userId: string;
    name: string;
    claims: number;
    impact: number;
  }>;
  popularCategories: Array<{
    category: string;
    count: number;
  }>;
}

export interface DonationAnalytics {
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
  averageDonationValue: number;
  categoryBreakdown: Array<{
    category: string;
    count: number;
    percentage: number;
  }>;
  timeSeries: Array<{
    date: string;
    count: number;
    value: number;
  }>;
}

export interface ClaimAnalytics {
  totalClaims: number;
  pendingClaims: number;
  completedClaims: number;
  averageCompletionTime: number;
  successRate: number;
  timeSeries: Array<{
    date: string;
    count: number;
    completed: number;
  }>;
}

export interface GeographicAnalytics {
  topRegions: Array<{
    region: string;
    count: number;
    percentage: number;
  }>;
  coverage: number;
  hotspots: Array<{
    latitude: number;
    longitude: number;
    intensity: number;
  }>;
}

export interface PerformanceAnalytics {
  responseTime: number;
  successRate: number;
  userSatisfaction: number;
  errorRate: number;
  uptime: number;
}

export interface TrendsAnalytics {
  donations: Array<{
    date: string;
    count: number;
    value: number;
  }>;
  claims: Array<{
    date: string;
    count: number;
    completed: number;
  }>;
  users: Array<{
    date: string;
    newUsers: number;
    activeUsers: number;
  }>;
} 