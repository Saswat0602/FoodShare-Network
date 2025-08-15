import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';
import { ParamBuilder } from '../utils/paramBuilder';

// Analytics Types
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

export interface PersonalAnalytics {
  totalDonations: number;
  totalClaims: number;
  totalImpact: number;
  averageRating: number;
  completionRate: number;
  responseTime: number;
  badges: string[];
  achievements: string[];
  streaks: {
    current: number;
    longest: number;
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

export interface UserAnalytics {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
  userGrowth: Array<{
    date: string;
    count: number;
  }>;
  userTypes: Array<{
    type: string;
    count: number;
    percentage: number;
  }>;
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

class AnalyticsService {
  // Get analytics overview
  async getAnalyticsOverview(): Promise<AnalyticsOverview> {
    try {
      const response = await axiosInstance.get<AnalyticsOverview>(
        API_ENDPOINTS.ANALYTICS.OVERVIEW
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting analytics overview:', error);
      throw error;
    }
  }

  // Get personal analytics
  async getPersonalAnalytics(): Promise<PersonalAnalytics> {
    try {
      const response = await axiosInstance.get<PersonalAnalytics>(
        API_ENDPOINTS.ANALYTICS.PERSONAL
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting personal analytics:', error);
      throw error;
    }
  }

  // Get community analytics
  async getCommunityAnalytics(): Promise<CommunityAnalytics> {
    try {
      const response = await axiosInstance.get<CommunityAnalytics>(
        API_ENDPOINTS.ANALYTICS.COMMUNITY
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting community analytics:', error);
      throw error;
    }
  }

  // Get donation analytics
  async getDonationAnalytics(): Promise<DonationAnalytics> {
    try {
      const response = await axiosInstance.get<DonationAnalytics>(
        API_ENDPOINTS.ANALYTICS.DONATIONS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting donation analytics:', error);
      throw error;
    }
  }

  // Get claim analytics
  async getClaimAnalytics(): Promise<ClaimAnalytics> {
    try {
      const response = await axiosInstance.get<ClaimAnalytics>(
        API_ENDPOINTS.ANALYTICS.CLAIMS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting claim analytics:', error);
      throw error;
    }
  }

  // Get user analytics
  async getUserAnalytics(): Promise<UserAnalytics> {
    try {
      const response = await axiosInstance.get<UserAnalytics>(
        API_ENDPOINTS.ANALYTICS.USERS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting user analytics:', error);
      throw error;
    }
  }

  // Get geographic analytics
  async getGeographicAnalytics(): Promise<GeographicAnalytics> {
    try {
      const response = await axiosInstance.get<GeographicAnalytics>(
        API_ENDPOINTS.ANALYTICS.GEOGRAPHIC
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting geographic analytics:', error);
      throw error;
    }
  }

  // Get performance analytics
  async getPerformanceAnalytics(): Promise<PerformanceAnalytics> {
    try {
      const response = await axiosInstance.get<PerformanceAnalytics>(
        API_ENDPOINTS.ANALYTICS.PERFORMANCE
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting performance analytics:', error);
      throw error;
    }
  }

  // Get trends analytics
  async getTrendsAnalytics(timeframe: string = '30d'): Promise<TrendsAnalytics> {
    try {
      const response = await axiosInstance.get<TrendsAnalytics>(
        `${API_ENDPOINTS.ANALYTICS.TRENDS}?timeframe=${timeframe}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting trends analytics:', error);
      throw error;
    }
  }

  // Get analytics reports
  async getAnalyticsReports(filters?: {
    type?: string;
    startDate?: string;
    endDate?: string;
    format?: 'json' | 'csv' | 'pdf';
  }): Promise<any> {
    try {
      const params = ParamBuilder.buildSimpleParams(filters || {});
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.ANALYTICS.REPORTS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting analytics reports:', error);
      throw error;
    }
  }

  // Get custom analytics with filters
  async getCustomAnalytics(filters: {
    metrics: string[];
    dimensions: string[];
    filters?: any;
    timeRange?: {
      start: string;
      end: string;
    };
  }): Promise<any> {
    try {
      const response = await axiosInstance.post(
        `${API_ENDPOINTS.ANALYTICS.OVERVIEW}/custom`,
        filters
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting custom analytics:', error);
      throw error;
    }
  }
}

const analyticsService = new AnalyticsService();
export default analyticsService;
