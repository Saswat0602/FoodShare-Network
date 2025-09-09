import { API_CONFIG, API_ENDPOINTS } from '../config';
import { getStoredAccessToken } from '../utils/authPersistence';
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
    options: RequestInit = {}
  ): Promise<AnalyticsResponse<T>> {
    try {
      const authToken = await getStoredAccessToken();
      
      const config: RequestInit = {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(authToken && { Authorization: `Bearer ${authToken}` }),
          ...options.headers,
        },
      };

      console.log('Analytics API Request:', {
        url: `${API_CONFIG.BASE_URL}${endpoint}`,
        method: options.method || 'GET',
        headers: config.headers,
      });

      const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, config);
      
      console.log('Analytics API Response:', {
        status: response.status,
        statusText: response.statusText,
        url: response.url,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Analytics API Error:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText,
        });
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Analytics API Data:', data);

      return {
        success: true,
        data,
      };
    } catch (error) {
      console.error('Analytics Service Error:', error);
      return {
        success: false,
        data: null as T,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  // Personal Analytics
  async getPersonalAnalytics(): Promise<AnalyticsResponse<PersonalAnalytics>> {
    return this.makeRequest<PersonalAnalytics>(API_ENDPOINTS.ANALYTICS.PERSONAL);
  }

  async getPersonalImpact(): Promise<AnalyticsResponse<any>> {
    return this.makeRequest<any>(API_ENDPOINTS.ANALYTICS.PERSONAL_IMPACT);
  }

  // Platform Analytics
  async getPlatformOverview(filters?: AnalyticsFilters): Promise<AnalyticsResponse<PlatformAnalytics>> {
    const queryParams = new URLSearchParams();
    if (filters?.days) queryParams.append('days', filters.days.toString());
    if (filters?.startDate) queryParams.append('startDate', filters.startDate);
    if (filters?.endDate) queryParams.append('endDate', filters.endDate);

    const endpoint = `${API_ENDPOINTS.ANALYTICS.OVERVIEW}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.makeRequest<PlatformAnalytics>(endpoint);
  }

  async getUserAnalytics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<UserAnalytics>> {
    const queryParams = new URLSearchParams();
    if (filters?.days) queryParams.append('days', filters.days.toString());
    if (filters?.startDate) queryParams.append('startDate', filters.startDate);
    if (filters?.endDate) queryParams.append('endDate', filters.endDate);

    const endpoint = `${API_ENDPOINTS.ANALYTICS.USERS}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.makeRequest<UserAnalytics>(endpoint);
  }

  async getDonationAnalytics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<DonationAnalytics>> {
    const queryParams = new URLSearchParams();
    if (filters?.days) queryParams.append('days', filters.days.toString());
    if (filters?.startDate) queryParams.append('startDate', filters.startDate);
    if (filters?.endDate) queryParams.append('endDate', filters.endDate);
    if (filters?.category) queryParams.append('category', filters.category);

    const endpoint = `${API_ENDPOINTS.ANALYTICS.DONATIONS}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.makeRequest<DonationAnalytics>(endpoint);
  }

  async getClaimAnalytics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<ClaimAnalytics>> {
    const queryParams = new URLSearchParams();
    if (filters?.days) queryParams.append('days', filters.days.toString());
    if (filters?.startDate) queryParams.append('startDate', filters.startDate);
    if (filters?.endDate) queryParams.append('endDate', filters.endDate);
    if (filters?.status) queryParams.append('status', filters.status);

    const endpoint = `${API_ENDPOINTS.ANALYTICS.CLAIMS}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.makeRequest<ClaimAnalytics>(endpoint);
  }

  async getRatingAnalytics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<RatingAnalytics>> {
    const queryParams = new URLSearchParams();
    if (filters?.days) queryParams.append('days', filters.days.toString());
    if (filters?.startDate) queryParams.append('startDate', filters.startDate);
    if (filters?.endDate) queryParams.append('endDate', filters.endDate);

    const endpoint = `${API_ENDPOINTS.ANALYTICS.RATINGS}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.makeRequest<RatingAnalytics>(endpoint);
  }

  // Community Analytics
  async getCommunityAnalytics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<CommunityAnalytics>> {
    const queryParams = new URLSearchParams();
    if (filters?.days) queryParams.append('days', filters.days.toString());
    if (filters?.startDate) queryParams.append('startDate', filters.startDate);
    if (filters?.endDate) queryParams.append('endDate', filters.endDate);
    
    const endpoint = `${API_ENDPOINTS.ANALYTICS.COMMUNITY}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.makeRequest<CommunityAnalytics>(endpoint);
  }

  // Geographic Analytics
  async getGeographicAnalytics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<GeographicAnalytics>> {
    const queryParams = new URLSearchParams();
    if (filters?.days) queryParams.append('days', filters.days.toString());
    if (filters?.startDate) queryParams.append('startDate', filters.startDate);
    if (filters?.endDate) queryParams.append('endDate', filters.endDate);
    
    const endpoint = `${API_ENDPOINTS.ANALYTICS.GEOGRAPHIC}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.makeRequest<GeographicAnalytics>(endpoint);
  }

  // Performance Metrics
  async getPerformanceMetrics(filters?: AnalyticsFilters): Promise<AnalyticsResponse<PerformanceMetrics>> {
    const queryParams = new URLSearchParams();
    if (filters?.days) queryParams.append('days', filters.days.toString());
    if (filters?.startDate) queryParams.append('startDate', filters.startDate);
    if (filters?.endDate) queryParams.append('endDate', filters.endDate);
    
    const endpoint = `${API_ENDPOINTS.ANALYTICS.PERFORMANCE}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.makeRequest<PerformanceMetrics>(endpoint);
  }

  // Reports
  async generateReport(reportType: string, filters?: AnalyticsFilters): Promise<AnalyticsResponse<Record<string, unknown>>> {
    return this.makeRequest<Record<string, unknown>>(API_ENDPOINTS.ANALYTICS.REPORTS, {
      method: 'POST',
      body: JSON.stringify({ reportType, filters }),
    });
  }

  // Export Analytics Data
  async exportAnalyticsData(filters?: AnalyticsFilters): Promise<AnalyticsResponse<Record<string, unknown>>> {
    const queryParams = new URLSearchParams();
    if (filters?.days) queryParams.append('days', filters.days.toString());
    if (filters?.startDate) queryParams.append('startDate', filters.startDate);
    if (filters?.endDate) queryParams.append('endDate', filters.endDate);
    
    const endpoint = `${API_ENDPOINTS.ANALYTICS.EXPORT}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.makeRequest<Record<string, unknown>>(endpoint);
  }
}

export const analyticsService = new AnalyticsService();
export default analyticsService;