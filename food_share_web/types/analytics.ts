export interface AnalyticsOverview {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  totalRatings: number;
  activeUsers: number;
  newUsers: number;
  newDonations: number;
  newClaims: number;
  newRatings: number;
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface AnalyticsFilters {
  timeRange?: string;
  dateFrom?: string;
  dateTo?: string;
  category?: string;
  status?: string;
  userId?: string;
}

export interface UserAnalytics {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
  userTypes: UserTypeBreakdown;
  userActivity: TrendData[];
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface DonationAnalytics {
  totalDonations: number;
  activeDonations: number;
  newDonations: number;
  categoryBreakdown: CategoryBreakdown[];
  donationTrend: TrendData[];
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface ClaimAnalytics {
  totalClaims: number;
  activeClaims: number;
  newClaims: number;
  claimTrend: TrendData[];
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface RatingAnalytics {
  totalRatings: number;
  averageRating: number;
  ratingDistribution: Array<{
    rating: number;
    count: number;
    percentage: number;
  }>;
  ratingTrend: TrendData[];
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface GeographicAnalytics {
  totalLocations: number;
  topLocations: Array<{
    location: string;
    count: number;
    percentage: number;
  }>;
  locationTrend: TrendData[];
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface PerformanceMetrics {
  averageResponseTime: number;
  uptime: number;
  errorRate: number;
  throughput: number;
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface PersonalAnalytics {
  overview: {
    totalDonations: number;
    totalClaims: number;
    totalRatings: number;
    totalAchievements: number;
    totalBadges: number;
    currentStreak: number;
    totalImpact: number;
  };
  recentActivity: ActivityItem[];
  trends: PersonalTrends;
  achievements: Achievement[];
  impact: ImpactMetrics;
}

export interface ActivityItem {
  id: string;
  type: 'donation' | 'claim' | 'rating' | 'achievement';
  title: string;
  description?: string;
  createdAt: string;
  metadata?: Record<string, any>;
}

export interface PersonalTrends {
  donationsOverTime: TrendData[];
  claimsOverTime: TrendData[];
  ratingsOverTime: TrendData[];
}

export interface TrendData {
  date: string;
  value: number;
  label?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: string;
  category: 'donation' | 'claim' | 'streak' | 'community' | 'impact';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface ImpactMetrics {
  carbonSaved: number; // in kg
  moneySaved: number; // in dollars
  peopleHelped: number;
  foodWasteReduced: number; // in kg
  mealsProvided: number;
}

export interface PlatformAnalytics {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  totalRatings: number;
  activeUsers: number;
  newUsers: number;
  newDonations: number;
  newClaims: number;
  newRatings: number;
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface UserAnalytics {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
  userTypes: UserTypeBreakdown;
  userActivity: TrendData[];
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface UserTypeBreakdown {
  donors: number;
  recipients: number;
  both: number;
}

export interface DonationAnalytics {
  totalDonations: number;
  activeDonations: number;
  newDonations: number;
  categoryBreakdown: CategoryBreakdown[];
  donationTrend: TrendData[];
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface CategoryBreakdown {
  category: string;
  count: number;
  percentage: number;
}

export interface ClaimAnalytics {
  totalClaims: number;
  successfulClaims: number;
  pendingClaims: number;
  rejectedClaims: number;
  claimTrend: TrendData[];
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface RatingAnalytics {
  totalRatings: number;
  averageRating: number;
  ratingDistribution: RatingDistribution[];
  ratingTrend: TrendData[];
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface RatingDistribution {
  rating: number;
  count: number;
  percentage: number;
}

export interface AnalyticsFilters {
  days?: number;
  startDate?: string;
  endDate?: string;
  category?: string;
  status?: string;
  userId?: string;
}

export interface CommunityAnalytics {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  topContributors: Contributor[];
  recentActivity: ActivityItem[];
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export interface Contributor {
  id: string;
  name: string;
  email: string;
  totalDonations: number;
  totalClaims: number;
  impactScore: number;
  avatar?: string;
  joinedAt: string;
}

export interface AnalyticsResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}