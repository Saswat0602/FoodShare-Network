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
  badges: Badge[];
  streaks: Streak[];
}

export interface CommunityAnalytics {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  totalImpact: {
    foodWastePrevented: number;
    peopleFed: number;
    carbonFootprintReduced: number;
  };
  topContributors: Array<{
    userId: string;
    name: string;
    donations: number;
    impact: number;
  }>;
  trends: {
    donations: number[];
    claims: number[];
    users: number[];
    dates: string[];
  };
} 