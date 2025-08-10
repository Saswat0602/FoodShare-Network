import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { 
  AnalyticsOverview,
  UserAnalytics,
  DonationAnalytics,
  ClaimAnalytics,
  RatingAnalytics,
  GeographicAnalytics,
  PerformanceMetrics,
  PersonalAnalytics,
  CommunityAnalytics,
  AnalyticsFilters,
  AnalyticsReport,
  RealTimeStats,
  LiveActivity,
  AnalyticsSettings
} from '../types';

class AnalyticsService {
  // Platform Analytics
  async getPlatformOverview(days?: number): Promise<AnalyticsOverview> {
    try {
      const params = new URLSearchParams();
      if (days) params.append('days', days.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.ANALYTICS.OVERVIEW}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting platform overview:', error);
      throw error;
    }
  }

  async getUserAnalytics(days?: number): Promise<UserAnalytics> {
    try {
      const params = new URLSearchParams();
      if (days) params.append('days', days.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.ANALYTICS.USERS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting user analytics:', error);
      throw error;
    }
  }

  async getDonationAnalytics(days?: number): Promise<DonationAnalytics> {
    try {
      const params = new URLSearchParams();
      if (days) params.append('days', days.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.ANALYTICS.DONATIONS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting donation analytics:', error);
      throw error;
    }
  }

  async getClaimAnalytics(days?: number): Promise<ClaimAnalytics> {
    try {
      const params = new URLSearchParams();
      if (days) params.append('days', days.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.ANALYTICS.CLAIMS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting claim analytics:', error);
      throw error;
    }
  }

  async getRatingAnalytics(days?: number): Promise<RatingAnalytics> {
    try {
      const params = new URLSearchParams();
      if (days) params.append('days', days.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.ANALYTICS.RATINGS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting rating analytics:', error);
      throw error;
    }
  }

  async getGeographicAnalytics(): Promise<GeographicAnalytics> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.GEOGRAPHIC);
      return response.data;
    } catch (error) {
      console.error('Error getting geographic analytics:', error);
      throw error;
    }
  }

  async getPerformanceMetrics(days?: number): Promise<PerformanceMetrics> {
    try {
      const params = new URLSearchParams();
      if (days) params.append('days', days.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.ANALYTICS.PERFORMANCE}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting performance metrics:', error);
      throw error;
    }
  }

  // Personal Analytics
  async getPersonalAnalytics(): Promise<PersonalAnalytics> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.PERSONAL);
      return response.data;
    } catch (error) {
      console.error('Error getting personal analytics:', error);
      throw error;
    }
  }

  async getPersonalImpact(): Promise<PersonalAnalytics['personalImpact']> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.PERSONAL_IMPACT);
      return response.data;
    } catch (error) {
      console.error('Error getting personal impact:', error);
      throw error;
    }
  }

  async getPersonalTrends(): Promise<PersonalAnalytics['personalTrends']> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.PERSONAL_TRENDS);
      return response.data;
    } catch (error) {
      console.error('Error getting personal trends:', error);
      throw error;
    }
  }

  async getPersonalAchievements(): Promise<PersonalAnalytics['achievements']> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.PERSONAL_ACHIEVEMENTS);
      return response.data;
    } catch (error) {
      console.error('Error getting personal achievements:', error);
      throw error;
    }
  }

  async getPersonalStats(): Promise<PersonalAnalytics['personalStats']> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.PERSONAL_STATS);
      return response.data;
    } catch (error) {
      console.error('Error getting personal stats:', error);
      throw error;
    }
  }

  async getActivityHistory(): Promise<PersonalAnalytics['activityHistory']> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.ACTIVITY_HISTORY);
      return response.data;
    } catch (error) {
      console.error('Error getting activity history:', error);
      throw error;
    }
  }

  async getMonthlyReports(): Promise<PersonalAnalytics['monthlyReports']> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.MONTHLY_REPORTS);
      return response.data;
    } catch (error) {
      console.error('Error getting monthly reports:', error);
      throw error;
    }
  }

  // Community Analytics
  async getCommunityAnalytics(): Promise<CommunityAnalytics> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.COMMUNITY);
      return response.data;
    } catch (error) {
      console.error('Error getting community analytics:', error);
      throw error;
    }
  }

  async getCommunityOverview(): Promise<CommunityAnalytics['communityOverview']> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.COMMUNITY_OVERVIEW);
      return response.data;
    } catch (error) {
      console.error('Error getting community overview:', error);
      throw error;
    }
  }

  async getCommunityTrends(): Promise<CommunityAnalytics['communityTrends']> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.COMMUNITY_TRENDS);
      return response.data;
    } catch (error) {
      console.error('Error getting community trends:', error);
      throw error;
    }
  }

  async getTopContributors(): Promise<CommunityAnalytics['topContributors']> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.TOP_CONTRIBUTORS);
      return response.data;
    } catch (error) {
      console.error('Error getting top contributors:', error);
      throw error;
    }
  }

  async getCommunityEvents(): Promise<CommunityAnalytics['communityEvents']> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.COMMUNITY_EVENTS);
      return response.data;
    } catch (error) {
      console.error('Error getting community events:', error);
      throw error;
    }
  }

  // Custom Reports
  async generateReport(reportType: string, filters?: AnalyticsFilters): Promise<AnalyticsReport> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.ANALYTICS.REPORTS, {
        reportType,
        filters,
      });
      return response.data;
    } catch (error) {
      console.error('Error generating report:', error);
      throw error;
    }
  }

  async getReportHistory(): Promise<AnalyticsReport[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.REPORT_HISTORY);
      return response.data;
    } catch (error) {
      console.error('Error getting report history:', error);
      throw error;
    }
  }

  async downloadReport(reportId: string): Promise<Blob> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.ANALYTICS.DOWNLOAD_REPORT}/${reportId}`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error('Error downloading report:', error);
      throw error;
    }
  }

  // Real-time Analytics
  async getRealTimeStats(): Promise<RealTimeStats> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.REAL_TIME);
      return response.data;
    } catch (error) {
      console.error('Error getting real-time stats:', error);
      throw error;
    }
  }

  async getLiveActivity(): Promise<LiveActivity[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.LIVE_ACTIVITY);
      return response.data;
    } catch (error) {
      console.error('Error getting live activity:', error);
      throw error;
    }
  }

  // Analytics Settings
  async getAnalyticsSettings(): Promise<AnalyticsSettings> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.SETTINGS);
      return response.data;
    } catch (error) {
      console.error('Error getting analytics settings:', error);
      throw error;
    }
  }

  async updateAnalyticsSettings(settings: AnalyticsSettings): Promise<AnalyticsSettings> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.ANALYTICS.SETTINGS, settings);
      return response.data;
    } catch (error) {
      console.error('Error updating analytics settings:', error);
      throw error;
    }
  }

  // Data Export
  async exportAnalyticsData(filters?: AnalyticsFilters): Promise<Blob> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.ANALYTICS.EXPORT, filters, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting analytics data:', error);
      throw error;
    }
  }
}

export const analyticsService = new AnalyticsService();
export default analyticsService; 