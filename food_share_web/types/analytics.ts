// Enhanced Analytics Types
export interface AnalyticsOverview {
  overview: {
    totalUsers: number;
    newUsers: number;
    activeUsers: number;
    totalDonations: number;
    newDonations: number;
    totalClaims: number;
    newClaims: number;
    totalRatings: number;
    newRatings: number;
    totalReports: number;
    newReports: number;
  };
  impactMetrics: {
    totalDonations: number;
    completedClaims: number;
    uniqueUsersHelped: number;
    averageDonationsPerUser: number;
  };
}

export interface UserAnalytics {
  userGrowth: Array<{
    date: string;
    count: number;
  }>;
  userRoles: Array<{
    role: string;
    _count: { role: number };
  }>;
  userTypes: Array<{
    userType: string;
    _count: { userType: number };
  }>;
  userActivity: {
    activeUsers: number;
    totalUsers: number;
    activityRate: number;
  };
  topUsers: Array<{
    id: string;
    profile: {
      firstName: string;
      lastName: string;
      displayName?: string;
      totalDonations: number;
      totalClaims: number;
      averageRating: number;
    };
  }>;
  userRetention: {
    day1Retention: number;
    day7Retention: number;
    day30Retention: number;
  };
}

export interface DonationAnalytics {
  donationTrends: Array<{
    date: string;
    count: number;
  }>;
  donationCategories: Array<{
    category: string;
    _count: { category: number };
  }>;
  donationUrgency: Array<{
    urgency: string;
    _count: { urgency: number };
  }>;
  donationStatus: Array<{
    status: string;
    _count: { status: number };
  }>;
  topDonors: Array<{
    id: string;
    profile: {
      firstName: string;
      lastName: string;
      displayName?: string;
      totalDonations: number;
      averageRating: number;
    };
  }>;
  donationImpact: {
    totalDonations: number;
    claimedDonations: number;
    claimRate: number;
  };
}

export interface ClaimAnalytics {
  claimTrends: Array<{
    date: string;
    count: number;
  }>;
  claimStatus: Array<{
    status: string;
    _count: { status: number };
  }>;
  claimCompletion: {
    totalClaims: number;
    completedClaims: number;
    completionRate: number;
  };
  topClaimants: Array<{
    id: string;
    profile: {
      firstName: string;
      lastName: string;
      displayName?: string;
      totalClaims: number;
      averageRating: number;
    };
  }>;
  claimEfficiency: {
    averageClaimToCompletionTime: number;
    averagePickupTime: number;
  };
}

export interface RatingAnalytics {
  ratingTrends: Array<{
    date: string;
    count: number;
  }>;
  ratingDistribution: Array<{
    score: number;
    _count: { score: number };
  }>;
  ratingTypes: Array<{
    type: string;
    _count: { type: number };
  }>;
  topRatedUsers: Array<{
    id: string;
    profile: {
      firstName: string;
      lastName: string;
      displayName?: string;
      averageRating: number;
      totalRatings: number;
    };
  }>;
  ratingQuality: {
    averageRating: number;
    totalRatings: number;
  };
}

export interface GeographicAnalytics {
  userLocations: Array<{
    latitude: number;
    longitude: number;
    count: number;
  }>;
  donationLocations: Array<{
    latitude: number;
    longitude: number;
    count: number;
  }>;
  claimLocations: Array<{
    latitude: number;
    longitude: number;
    count: number;
  }>;
  geographicImpact: {
    totalLocations: number;
    averageDistance: number;
    coverageArea: number;
  };
}

export interface PerformanceMetrics {
  responseTimes: {
    averageResponseTime: number;
    p95ResponseTime: number;
    p99ResponseTime: number;
  };
  successRates: {
    overallSuccessRate: number;
    apiSuccessRate: number;
    databaseSuccessRate: number;
  };
  errorRates: {
    errorRate: number;
    topErrors: Array<{
      error: string;
      count: number;
    }>;
  };
  systemPerformance: {
    memoryUsage: {
      rss: number;
      heapTotal: number;
      heapUsed: number;
      external: number;
    };
    uptime: number;
    cpuUsage: {
      user: number;
      system: number;
      idle: number;
    };
  };
}

export interface PersonalAnalytics {
  // Personal Impact
  personalImpact: {
    totalDonations: number;
    totalClaims: number;
    totalPeopleHelped: number;
    carbonSaved: number; // kg CO2
    moneySaved: number; // in local currency
    volunteerHours: number;
  };
  
  // Personal Trends
  personalTrends: {
    donationsThisMonth: number;
    claimsThisMonth: number;
    donationsThisWeek: number;
    claimsThisWeek: number;
    averageDonationsPerMonth: number;
    averageClaimsPerMonth: number;
  };
  
  // Personal Achievements
  achievements: Array<{
    id: string;
    type: string;
    title: string;
    description: string;
    icon: string;
    points: number;
    unlockedAt: string;
    progress?: number;
    target?: number;
  }>;
  
  // Personal Stats
  personalStats: {
    currentStreak: number;
    longestStreak: number;
    totalRating: number;
    averageRating: number;
    totalReviews: number;
    communityRank: number;
  };
  
  // Activity History
  activityHistory: Array<{
    id: string;
    type: 'donation' | 'claim' | 'achievement' | 'rating';
    title: string;
    description: string;
    date: string;
    metadata?: Record<string, unknown>;
  }>;
  
  // Monthly Reports
  monthlyReports: Array<{
    month: string;
    donations: number;
    claims: number;
    peopleHelped: number;
    carbonSaved: number;
    moneySaved: number;
    volunteerHours: number;
  }>;
}

export interface CommunityAnalytics {
  // Community Overview
  communityOverview: {
    totalMembers: number;
    activeMembers: number;
    totalDonations: number;
    totalClaims: number;
    totalPeopleHelped: number;
    communityImpact: number;
  };
  
  // Community Trends
  communityTrends: {
    growthRate: number;
    activityRate: number;
    engagementRate: number;
    retentionRate: number;
  };
  
  // Top Contributors
  topContributors: Array<{
    id: string;
    name: string;
    avatar?: string;
    donations: number;
    claims: number;
    impact: number;
    rating: number;
  }>;
  
  // Community Events
  communityEvents: Array<{
    id: string;
    title: string;
    description: string;
    date: string;
    participants: number;
    impact: number;
  }>;
}

export interface AnalyticsFilters {
  timeRange?: 'day' | 'week' | 'month' | 'quarter' | 'year' | 'custom';
  startDate?: string;
  endDate?: string;
  category?: string;
  location?: string;
  userType?: string;
  status?: string;
}

export interface AnalyticsReport {
  reportType: string;
  data: Record<string, unknown>;
  generatedAt: string;
  filters: AnalyticsFilters;
} 

export interface AnalyticsActivity {
  id: string;
  type: 'donation' | 'claim' | 'rating' | 'achievement';
  title: string;
  description: string;
  createdAt: string;
}

export interface AnalyticsContributor {
  id: string;
  name: string;
  donationsCount: number;
  rating: number;
}

export interface RealTimeStats {
  activeUsers: number;
  activeDonations: number;
  activeClaims: number;
  recentActivity: {
    donations: number;
    claims: number;
    ratings: number;
  };
  systemHealth: {
    uptime: number;
    memoryUsage: number;
    cpuUsage: number;
  };
}

export interface LiveActivity {
  id: string;
  type: 'donation' | 'claim' | 'rating' | 'user_joined';
  title: string;
  description: string;
  userId?: string;
  userName?: string;
  userAvatar?: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface AnalyticsSettings {
  enabled: boolean;
  dataRetention: {
    days: number;
    autoDelete: boolean;
  };
  privacy: {
    anonymizeData: boolean;
    shareAggregatedStats: boolean;
  };
  notifications: {
    weeklyReport: boolean;
    monthlyReport: boolean;
    alerts: boolean;
  };
  export: {
    format: 'csv' | 'json' | 'pdf';
    includePersonalData: boolean;
  };
} 