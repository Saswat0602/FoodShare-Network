import { axiosInstance } from './axiosInstance';
import {
  PersonalAnalytics,
  PlatformAnalytics,
  UserAnalytics,
  DonationAnalytics,
  ClaimAnalytics,
  RatingAnalytics,
  CommunityAnalytics,
  GeographicAnalytics,
  PerformanceMetrics,
  AnalyticsFilters,
  AnalyticsResponse,
} from '../types/analytics';

class AnalyticsService {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit & { params?: any } = {}
  ): Promise<AnalyticsResponse<T>> {
    try {
      console.log('Analytics API Request:', {
        url: endpoint,
        method: options.method || 'GET',
      });

      const response = await axiosInstance({
        url: endpoint,
        method: options.method || 'GET',
        data: options.body ? JSON.parse(options.body as string) : undefined,
        params: options.params,
      });

      console.log('Analytics API Response:', {
        status: response.status,
        data: response.data,
      });

      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      console.error('Analytics Service Error:', error);
      return {
        success: false,
        data: null as T,
        error: error.response?.data?.message || error.message || 'Unknown error occurred',
      };
    }
  }

  // Personal Analytics
  async getPersonalAnalytics(): Promise<AnalyticsResponse<PersonalAnalytics>> {
    return this.makeRequest<PersonalAnalytics>('/analytics/personal');
  }

  async getPersonalImpact(): Promise<AnalyticsResponse<any>> {
    return this.makeRequest<any>('/analytics/personal/impact');
  }

  // Platform Analytics
  async getPlatformOverview(filters?: AnalyticsFilters): Promise<AnalyticsResponse<PlatformAnalytics>> {
    const params: any = {};
    if (filters?.days) params.days = filters.days;
    if (filters?.startDate) params.startDate = filters.startDate;
    if (filters?.endDate) params.endDate = filters.endDate;

    return this.makeRequest<PlatformAnalytics>('/analytics/overview', { params });
  }

  async getUserAnalytics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<UserAnalytics>> {
    const params: any = {};
    if (filters?.days) params.days = filters.days;
    if (filters?.startDate) params.startDate = filters.startDate;
    if (filters?.endDate) params.endDate = filters.endDate;

    return this.makeRequest<UserAnalytics>('/analytics/users', { params });
  }

  async getDonationAnalytics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<DonationAnalytics>> {
    const params: any = {};
    if (filters?.days) params.days = filters.days;
    if (filters?.startDate) params.startDate = filters.startDate;
    if (filters?.endDate) params.endDate = filters.endDate;
    if (filters?.category) params.category = filters.category;

    return this.makeRequest<DonationAnalytics>('/analytics/donations', { params });
  }

  async getClaimAnalytics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<ClaimAnalytics>> {
    const params: any = {};
    if (filters?.days) params.days = filters.days;
    if (filters?.startDate) params.startDate = filters.startDate;
    if (filters?.endDate) params.endDate = filters.endDate;
    if (filters?.status) params.status = filters.status;

    return this.makeRequest<ClaimAnalytics>('/analytics/claims', { params });
  }

  async getRatingAnalytics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<RatingAnalytics>> {
    const params: any = {};
    if (filters?.days) params.days = filters.days;
    if (filters?.startDate) params.startDate = filters.startDate;
    if (filters?.endDate) params.endDate = filters.endDate;

    return this.makeRequest<RatingAnalytics>('/analytics/ratings', { params });
  }

  // Reports
  async generateReport(reportType: string, filters?: AnalyticsFilters): Promise<AnalyticsResponse<any>> {
    return this.makeRequest<any>('/analytics/reports', {
      method: 'POST',
      body: JSON.stringify({ reportType, filters }),
    });
  }

  // Community Analytics
  async getCommunityAnalytics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<CommunityAnalytics>> {
    return this.makeRequest<CommunityAnalytics>('/analytics/community', {
      method: 'GET',
      params: filters,
    });
  }

  // Geographic Analytics
  async getGeographicAnalytics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<GeographicAnalytics>> {
    return this.makeRequest<GeographicAnalytics>('/analytics/geographic', {
      method: 'GET',
      params: filters,
    });
  }

  // Performance Metrics
  async getPerformanceMetrics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<PerformanceMetrics>> {
    return this.makeRequest<PerformanceMetrics>('/analytics/performance', {
      method: 'GET',
      params: filters,
    });
  }

  // Export Analytics Data
  async exportAnalyticsData(filters?: AnalyticsFilters): Promise<AnalyticsResponse<any>> {
    return this.makeRequest<any>('/analytics/export', {
      method: 'GET',
      params: filters,
    });
  }
}

export const analyticsService = new AnalyticsService();
export default analyticsService;