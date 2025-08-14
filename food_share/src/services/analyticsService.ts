import axiosInstance, { API_ENDPOINTS } from './axiosInstance';

// Types
export interface AnalyticsOverview {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  totalRatings: number;
  activeUsers: number;
  newUsersThisMonth: number;
  donationsThisMonth: number;
  claimsThisMonth: number;
  averageRating: number;
  totalImpact: {
    foodWastePrevented: number;
    carbonSaved: number;
    moneySaved: number;
    peopleHelped: number;
  };
}

export interface UserAnalytics {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
  userGrowth: {
    date: string;
    users: number;
    newUsers: number;
  }[];
  userTypes: {
    type: string;
    count: number;
    percentage: number;
  }[];
  userRoles: {
    role: string;
    count: number;
    percentage: number;
  }[];
  userActivity: {
    date: string;
    activeUsers: number;
    totalActions: number;
  }[];
  topUsers: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
    totalDonations: number;
    totalClaims: number;
    totalRatings: number;
    averageRating: number;
  }[];
}

export interface DonationAnalytics {
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
  donationsThisMonth: number;
  averageDonationsPerUser: number;
  donationGrowth: {
    date: string;
    donations: number;
    completed: number;
  }[];
  donationCategories: {
    category: string;
    count: number;
    percentage: number;
  }[];
  donationStatuses: {
    status: string;
    count: number;
    percentage: number;
  }[];
  topDonors: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
    totalDonations: number;
    totalCompleted: number;
    averageRating: number;
  }[];
}

export interface ClaimAnalytics {
  totalClaims: number;
  pendingClaims: number;
  confirmedClaims: number;
  completedClaims: number;
  claimsThisMonth: number;
  averageClaimsPerUser: number;
  claimGrowth: {
    date: string;
    claims: number;
    completed: number;
  }[];
  claimStatuses: {
    status: string;
    count: number;
    percentage: number;
  }[];
  topRecipients: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
    totalClaims: number;
    totalCompleted: number;
    averageRating: number;
  }[];
}

export interface RatingAnalytics {
  totalRatings: number;
  averageRating: number;
  ratingDistribution: {
    rating: number;
    count: number;
    percentage: number;
  }[];
  ratingsThisMonth: number;
  topRatedUsers: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
    averageRating: number;
    totalRatings: number;
  }[];
}

export interface GeographicAnalytics {
  totalLocations: number;
  topCities: {
    city: string;
    state: string;
    donations: number;
    claims: number;
    users: number;
  }[];
  topStates: {
    state: string;
    donations: number;
    claims: number;
    users: number;
  }[];
  locationDistribution: {
    latitude: number;
    longitude: number;
    weight: number;
  }[];
}

export interface PerformanceAnalytics {
  averageResponseTime: number;
  systemUptime: number;
  errorRate: number;
  activeSessions: number;
  peakUsageTimes: {
    hour: number;
    activeUsers: number;
    requests: number;
  }[];
  performanceMetrics: {
    date: string;
    responseTime: number;
    errorRate: number;
    activeUsers: number;
  }[];
}

export interface PersonalAnalytics {
  userId: string;
  totalDonations: number;
  totalClaims: number;
  totalRatings: number;
  averageRating: number;
  impact: {
    foodWastePrevented: number;
    carbonSaved: number;
    moneySaved: number;
    peopleHelped: number;
  };
  activityHistory: {
    date: string;
    donations: number;
    claims: number;
    ratings: number;
  }[];
  achievements: {
    id: string;
    title: string;
    description: string;
    unlockedAt: string;
  }[];
  badges: {
    id: string;
    title: string;
    description: string;
    earnedAt: string;
  }[];
  streaks: {
    type: string;
    currentStreak: number;
    longestStreak: number;
  }[];
}

export interface PersonalImpact {
  userId: string;
  totalImpact: {
    foodWastePrevented: number;
    carbonSaved: number;
    moneySaved: number;
    peopleHelped: number;
  };
  monthlyImpact: {
    month: string;
    foodWastePrevented: number;
    carbonSaved: number;
    moneySaved: number;
    peopleHelped: number;
  }[];
  impactBreakdown: {
    donations: {
      count: number;
      impact: {
        foodWastePrevented: number;
        carbonSaved: number;
        moneySaved: number;
        peopleHelped: number;
      };
    };
    claims: {
      count: number;
      impact: {
        foodWastePrevented: number;
        carbonSaved: number;
        moneySaved: number;
        peopleHelped: number;
      };
    };
  };
}

export interface PersonalTrends {
  userId: string;
  activityTrends: {
    date: string;
    donations: number;
    claims: number;
    ratings: number;
  }[];
  impactTrends: {
    date: string;
    foodWastePrevented: number;
    carbonSaved: number;
    moneySaved: number;
    peopleHelped: number;
  }[];
  ratingTrends: {
    date: string;
    averageRating: number;
    totalRatings: number;
  }[];
}

export interface PersonalAchievements {
  userId: string;
  achievements: {
    id: string;
    title: string;
    description: string;
    icon?: string;
    points: number;
    unlockedAt: string;
    progress?: {
      current: number;
      target: number;
      percentage: number;
    };
  }[];
  totalPoints: number;
  level: number;
  nextLevel: {
    level: number;
    pointsRequired: number;
    currentPoints: number;
    progress: number;
  };
}

// Analytics Service Class
class AnalyticsService {
  /**
   * Get analytics overview
   */
  async getOverview(): Promise<AnalyticsOverview> {
    try {
      const response = await axiosInstance.get<AnalyticsOverview>(
        API_ENDPOINTS.ANALYTICS.OVERVIEW
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching analytics overview:', error);
      throw error;
    }
  }

  /**
   * Get user analytics
   */
  async getUserAnalytics(): Promise<UserAnalytics> {
    try {
      const response = await axiosInstance.get<UserAnalytics>(
        API_ENDPOINTS.ANALYTICS.USERS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching user analytics:', error);
      throw error;
    }
  }

  /**
   * Get donation analytics
   */
  async getDonationAnalytics(): Promise<DonationAnalytics> {
    try {
      const response = await axiosInstance.get<DonationAnalytics>(
        API_ENDPOINTS.ANALYTICS.DONATIONS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching donation analytics:', error);
      throw error;
    }
  }

  /**
   * Get claim analytics
   */
  async getClaimAnalytics(): Promise<ClaimAnalytics> {
    try {
      const response = await axiosInstance.get<ClaimAnalytics>(
        API_ENDPOINTS.ANALYTICS.CLAIMS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching claim analytics:', error);
      throw error;
    }
  }

  /**
   * Get rating analytics
   */
  async getRatingAnalytics(): Promise<RatingAnalytics> {
    try {
      const response = await axiosInstance.get<RatingAnalytics>(
        API_ENDPOINTS.ANALYTICS.RATINGS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching rating analytics:', error);
      throw error;
    }
  }

  /**
   * Get geographic analytics
   */
  async getGeographicAnalytics(): Promise<GeographicAnalytics> {
    try {
      const response = await axiosInstance.get<GeographicAnalytics>(
        API_ENDPOINTS.ANALYTICS.GEOGRAPHIC
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching geographic analytics:', error);
      throw error;
    }
  }

  /**
   * Get performance analytics
   */
  async getPerformanceAnalytics(): Promise<PerformanceAnalytics> {
    try {
      const response = await axiosInstance.get<PerformanceAnalytics>(
        API_ENDPOINTS.ANALYTICS.PERFORMANCE
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching performance analytics:', error);
      throw error;
    }
  }

  /**
   * Get personal analytics
   */
  async getPersonalAnalytics(): Promise<PersonalAnalytics> {
    try {
      const response = await axiosInstance.get<PersonalAnalytics>(
        API_ENDPOINTS.ANALYTICS.PERSONAL
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching personal analytics:', error);
      throw error;
    }
  }

  /**
   * Get personal impact
   */
  async getPersonalImpact(): Promise<PersonalImpact> {
    try {
      const response = await axiosInstance.get<PersonalImpact>(
        API_ENDPOINTS.ANALYTICS.PERSONAL_IMPACT
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching personal impact:', error);
      throw error;
    }
  }

  /**
   * Get personal trends
   */
  async getPersonalTrends(): Promise<PersonalTrends> {
    try {
      const response = await axiosInstance.get<PersonalTrends>(
        API_ENDPOINTS.ANALYTICS.PERSONAL_TRENDS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching personal trends:', error);
      throw error;
    }
  }

  /**
   * Get personal achievements
   */
  async getPersonalAchievements(): Promise<PersonalAchievements> {
    try {
      const response = await axiosInstance.get<PersonalAchievements>(
        API_ENDPOINTS.ANALYTICS.PERSONAL_ACHIEVEMENTS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching personal achievements:', error);
      throw error;
    }
  }

  /**
   * Get all analytics data
   */
  async getAllAnalytics(): Promise<{
    overview: AnalyticsOverview;
    users: UserAnalytics;
    donations: DonationAnalytics;
    claims: ClaimAnalytics;
    ratings: RatingAnalytics;
    geographic: GeographicAnalytics;
    performance: PerformanceAnalytics;
  }> {
    try {
      const [
        overview,
        users,
        donations,
        claims,
        ratings,
        geographic,
        performance,
      ] = await Promise.all([
        this.getOverview(),
        this.getUserAnalytics(),
        this.getDonationAnalytics(),
        this.getClaimAnalytics(),
        this.getRatingAnalytics(),
        this.getGeographicAnalytics(),
        this.getPerformanceAnalytics(),
      ]);

      return {
        overview,
        users,
        donations,
        claims,
        ratings,
        geographic,
        performance,
      };
    } catch (error: any) {
      console.error('Error fetching all analytics:', error);
      throw error;
    }
  }

  /**
   * Get all personal analytics data
   */
  async getAllPersonalAnalytics(): Promise<{
    personal: PersonalAnalytics;
    impact: PersonalImpact;
    trends: PersonalTrends;
    achievements: PersonalAchievements;
  }> {
    try {
      const [personal, impact, trends, achievements] = await Promise.all([
        this.getPersonalAnalytics(),
        this.getPersonalImpact(),
        this.getPersonalTrends(),
        this.getPersonalAchievements(),
      ]);

      return {
        personal,
        impact,
        trends,
        achievements,
      };
    } catch (error: any) {
      console.error('Error fetching all personal analytics:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const analyticsService = new AnalyticsService();
export default analyticsService; 