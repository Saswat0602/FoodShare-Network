import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { 
  MatchingPreferences,
  MatchingResult,
  MatchingFilters,
  PersonalizedRecommendation,
  MatchingInsights,
  AvailabilityAlert,
  MatchingStats,
  MatchingHistory,
  MatchingSettings,
  MatchingReport
} from '../types';

class MatchingService {
  // Smart Matching
  async getSmartMatches(preferences: MatchingPreferences): Promise<MatchingResult> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.MATCHING.SMART_MATCHES, preferences);
      return response.data;
    } catch (error) {
      console.error('Error getting smart matches:', error);
      throw error;
    }
  }

  async getPersonalizedRecommendations(): Promise<PersonalizedRecommendation[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.PERSONALIZED_RECOMMENDATIONS);
      return response.data;
    } catch (error) {
      console.error('Error getting personalized recommendations:', error);
      throw error;
    }
  }

  async searchMatches(filters: MatchingFilters): Promise<MatchingResult> {
    try {
      const params = new URLSearchParams();
      
      if (filters.category) filters.category.forEach(cat => params.append('category', cat));
      if (filters.urgency) filters.urgency.forEach(urg => params.append('urgency', urg));
      if (filters.status) filters.status.forEach(status => params.append('status', status));
      if (filters.latitude) params.append('latitude', filters.latitude.toString());
      if (filters.longitude) params.append('longitude', filters.longitude.toString());
      if (filters.radius) params.append('radius', filters.radius.toString());
      if (filters.availableFrom) params.append('availableFrom', filters.availableFrom);
      if (filters.availableUntil) params.append('availableUntil', filters.availableUntil);
      if (filters.minQuantity) params.append('minQuantity', filters.minQuantity.toString());
      if (filters.maxQuantity) params.append('maxQuantity', filters.maxQuantity.toString());
      if (filters.requiresRefrigeration !== undefined) params.append('requiresRefrigeration', filters.requiresRefrigeration.toString());
      if (filters.requiresTransport !== undefined) params.append('requiresTransport', filters.requiresTransport.toString());
      if (filters.minExpirationHours) params.append('minExpirationHours', filters.minExpirationHours.toString());
      if (filters.minDonorRating) params.append('minDonorRating', filters.minDonorRating.toString());
      if (filters.verifiedDonorsOnly !== undefined) params.append('verifiedDonorsOnly', filters.verifiedDonorsOnly.toString());
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.MATCHING.SEARCH}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error searching matches:', error);
      throw error;
    }
  }

  // Matching Insights
  async getMatchingInsights(): Promise<MatchingInsights> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.INSIGHTS);
      return response.data;
    } catch (error) {
      console.error('Error getting matching insights:', error);
      throw error;
    }
  }

  async getMatchingStats(): Promise<MatchingStats> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.STATS);
      return response.data;
    } catch (error) {
      console.error('Error getting matching stats:', error);
      throw error;
    }
  }

  async getMatchingHistory(): Promise<MatchingHistory[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.HISTORY);
      return response.data;
    } catch (error) {
      console.error('Error getting matching history:', error);
      throw error;
    }
  }

  // Availability Alerts
  async getAvailabilityAlerts(): Promise<AvailabilityAlert[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.AVAILABILITY_ALERTS);
      return response.data;
    } catch (error) {
      console.error('Error getting availability alerts:', error);
      throw error;
    }
  }

  async createAvailabilityAlert(alert: Partial<AvailabilityAlert>): Promise<AvailabilityAlert> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.MATCHING.AVAILABILITY_ALERTS, alert);
      return response.data;
    } catch (error) {
      console.error('Error creating availability alert:', error);
      throw error;
    }
  }

  async updateAvailabilityAlert(alertId: string, updates: Partial<AvailabilityAlert>): Promise<AvailabilityAlert> {
    try {
      const response = await axiosInstance.put(`${API_ENDPOINTS.MATCHING.AVAILABILITY_ALERTS}/${alertId}`, updates);
      return response.data;
    } catch (error) {
      console.error('Error updating availability alert:', error);
      throw error;
    }
  }

  async deleteAvailabilityAlert(alertId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.MATCHING.AVAILABILITY_ALERTS}/${alertId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting availability alert:', error);
      throw error;
    }
  }

  // Matching Preferences
  async getMatchingPreferences(): Promise<MatchingPreferences> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.PREFERENCES);
      return response.data;
    } catch (error) {
      console.error('Error getting matching preferences:', error);
      throw error;
    }
  }

  async updateMatchingPreferences(preferences: Partial<MatchingPreferences>): Promise<MatchingPreferences> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.MATCHING.PREFERENCES, preferences);
      return response.data;
    } catch (error) {
      console.error('Error updating matching preferences:', error);
      throw error;
    }
  }

  async resetMatchingPreferences(): Promise<MatchingPreferences> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.MATCHING.RESET_PREFERENCES);
      return response.data;
    } catch (error) {
      console.error('Error resetting matching preferences:', error);
      throw error;
    }
  }

  // Matching Settings
  async getMatchingSettings(): Promise<MatchingSettings> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.SETTINGS);
      return response.data;
    } catch (error) {
      console.error('Error getting matching settings:', error);
      throw error;
    }
  }

  async updateMatchingSettings(settings: Partial<MatchingSettings>): Promise<MatchingSettings> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.MATCHING.SETTINGS, settings);
      return response.data;
    } catch (error) {
      console.error('Error updating matching settings:', error);
      throw error;
    }
  }

  // Matching Reports
  async generateMatchingReport(period: { startDate: string; endDate: string }): Promise<MatchingReport> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.MATCHING.GENERATE_REPORT, period);
      return response.data;
    } catch (error) {
      console.error('Error generating matching report:', error);
      throw error;
    }
  }

  async getMatchingReports(): Promise<MatchingReport[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.REPORTS);
      return response.data;
    } catch (error) {
      console.error('Error getting matching reports:', error);
      throw error;
    }
  }

  async downloadMatchingReport(reportId: string): Promise<Blob> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.MATCHING.DOWNLOAD_REPORT}/${reportId}`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error('Error downloading matching report:', error);
      throw error;
    }
  }

  // Real-time Matching
  async getLiveMatches(): Promise<MatchingResult> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.LIVE_MATCHES);
      return response.data;
    } catch (error) {
      console.error('Error getting live matches:', error);
      throw error;
    }
  }

  async subscribeToMatches(callback: (matches: MatchingResult) => void): Promise<void> {
    try {
      // This would typically use WebSocket or Server-Sent Events
      // For now, we'll use polling
      const pollMatches = async () => {
        try {
          const matches = await this.getLiveMatches();
          callback(matches);
        } catch (error) {
          console.error('Error polling matches:', error);
        }
      };

      // Poll every 30 seconds
      setInterval(pollMatches, 30000);
    } catch (error) {
      console.error('Error subscribing to matches:', error);
      throw error;
    }
  }

  // Match Actions
  async likeMatch(donationId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.MATCHING.LIKE_MATCH}/${donationId}`);
      return response.data;
    } catch (error) {
      console.error('Error liking match:', error);
      throw error;
    }
  }

  async unlikeMatch(donationId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.MATCHING.LIKE_MATCH}/${donationId}`);
      return response.data;
    } catch (error) {
      console.error('Error unliking match:', error);
      throw error;
    }
  }

  async saveMatch(donationId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.MATCHING.SAVE_MATCH}/${donationId}`);
      return response.data;
    } catch (error) {
      console.error('Error saving match:', error);
      throw error;
    }
  }

  async unsaveMatch(donationId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.MATCHING.SAVE_MATCH}/${donationId}`);
      return response.data;
    } catch (error) {
      console.error('Error unsaving match:', error);
      throw error;
    }
  }

  async getSavedMatches(): Promise<MatchingResult> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.SAVED_MATCHES);
      return response.data;
    } catch (error) {
      console.error('Error getting saved matches:', error);
      throw error;
    }
  }

  // Match Feedback
  async provideMatchFeedback(donationId: string, feedback: {
    rating: number;
    comment?: string;
    wasHelpful: boolean;
  }): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.MATCHING.FEEDBACK}/${donationId}`, feedback);
      return response.data;
    } catch (error) {
      console.error('Error providing match feedback:', error);
      throw error;
    }
  }

  // Match Learning
  async improveMatching(): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.MATCHING.IMPROVE);
      return response.data;
    } catch (error) {
      console.error('Error improving matching:', error);
      throw error;
    }
  }

  async getMatchingSuggestions(): Promise<string[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.SUGGESTIONS);
      return response.data;
    } catch (error) {
      console.error('Error getting matching suggestions:', error);
      throw error;
    }
  }
}

export const matchingService = new MatchingService();
export default matchingService; 