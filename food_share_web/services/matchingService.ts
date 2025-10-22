import { axiosInstance } from './axiosInstance';
import { 
  MatchingPreferences, 
  MatchingFilters, 
  SmartMatch, 
  MatchLike, 
  SavedMatch, 
  MatchFeedback,
  MatchingInsights,
  AvailabilityAlert,
  MatchingApiResponse 
} from '@/types/matching';

class MatchingService {
  private baseUrl = '/matching';

  // Smart Matching
  async getSmartMatches(preferences?: MatchingPreferences): Promise<MatchingApiResponse<SmartMatch[]>> {
    try {
      const response = await axiosInstance.post(`${this.baseUrl}/smart-matches`, preferences);
      return response.data;
    } catch (error) {
      console.error('Error fetching smart matches:', error);
      throw error;
    }
  }

  async getPersonalizedRecommendations(): Promise<MatchingApiResponse<SmartMatch[]>> {
    try {
      const response = await axiosInstance.get(`${this.baseUrl}/personalized-recommendations`);
      return response.data;
    } catch (error) {
      console.error('Error fetching personalized recommendations:', error);
      throw error;
    }
  }

  // Search and Filter
  async searchMatches(filters: MatchingFilters): Promise<MatchingApiResponse<SmartMatch[]>> {
    try {
      // Convert array fields to multiple parameters for proper query string formatting
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach(item => params.append(key, item.toString()));
        } else if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
      
      const response = await axiosInstance.get(`${this.baseUrl}/search?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error searching matches:', error);
      throw error;
    }
  }

  // Preferences Management
  async getMatchingPreferences(): Promise<MatchingApiResponse<MatchingPreferences>> {
    try {
      const response = await axiosInstance.get(`${this.baseUrl}/preferences`);
      return response.data;
    } catch (error) {
      console.error('Error fetching matching preferences:', error);
      throw error;
    }
  }

  async updateMatchingPreferences(preferences: MatchingPreferences): Promise<MatchingApiResponse<MatchingPreferences>> {
    try {
      const response = await axiosInstance.put(`${this.baseUrl}/preferences`, preferences);
      return response.data;
    } catch (error) {
      console.error('Error updating matching preferences:', error);
      throw error;
    }
  }

  // Match Actions
  async likeMatch(donationId: string): Promise<MatchingApiResponse<MatchLike>> {
    try {
      const response = await axiosInstance.post(`${this.baseUrl}/like`, { donationId });
      return response.data;
    } catch (error) {
      console.error('Error liking match:', error);
      throw error;
    }
  }

  async unlikeMatch(donationId: string): Promise<MatchingApiResponse<void>> {
    try {
      const response = await axiosInstance.delete(`${this.baseUrl}/like/${donationId}`);
      return response.data;
    } catch (error) {
      console.error('Error unliking match:', error);
      throw error;
    }
  }

  async saveMatch(donationId: string, notes?: string, priority: 'low' | 'normal' | 'high' = 'normal'): Promise<MatchingApiResponse<SavedMatch>> {
    try {
      const response = await axiosInstance.post(`${this.baseUrl}/save`, { 
        donationId, 
        notes, 
        priority 
      });
      return response.data;
    } catch (error) {
      console.error('Error saving match:', error);
      throw error;
    }
  }

  async unsaveMatch(donationId: string): Promise<MatchingApiResponse<void>> {
    try {
      const response = await axiosInstance.delete(`${this.baseUrl}/save/${donationId}`);
      return response.data;
    } catch (error) {
      console.error('Error unsaving match:', error);
      throw error;
    }
  }

  async getSavedMatches(): Promise<MatchingApiResponse<SavedMatch[]>> {
    try {
      const response = await axiosInstance.get(`${this.baseUrl}/saved-matches`);
      return response.data;
    } catch (error) {
      console.error('Error fetching saved matches:', error);
      throw error;
    }
  }

  async getLikedMatches(): Promise<MatchingApiResponse<MatchLike[]>> {
    try {
      const response = await axiosInstance.get(`${this.baseUrl}/liked-matches`);
      return response.data;
    } catch (error) {
      console.error('Error fetching liked matches:', error);
      throw error;
    }
  }

  // Feedback
  async submitMatchFeedback(
    donationId: string, 
    rating: number, 
    feedback?: string, 
    categories: string[] = [],
    helpful?: boolean
  ): Promise<MatchingApiResponse<MatchFeedback>> {
    try {
      const response = await axiosInstance.post(`${this.baseUrl}/feedback`, {
        donationId,
        rating,
        feedback,
        categories,
        helpful
      });
      return response.data;
    } catch (error) {
      console.error('Error submitting match feedback:', error);
      throw error;
    }
  }

  async getMatchFeedback(donationId: string): Promise<MatchingApiResponse<MatchFeedback[]>> {
    try {
      const response = await axiosInstance.get(`${this.baseUrl}/feedback/${donationId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching match feedback:', error);
      throw error;
    }
  }

  // Analytics and Insights
  async getMatchingInsights(): Promise<MatchingApiResponse<MatchingInsights>> {
    try {
      const response = await axiosInstance.get(`${this.baseUrl}/insights`);
      return response.data;
    } catch (error) {
      console.error('Error fetching matching insights:', error);
      throw error;
    }
  }

  async getMatchingStats(): Promise<MatchingApiResponse<{
    totalMatches: number;
    averageScore: number;
    successRate: number;
    topCategories: Array<{ category: string; count: number }>;
  }>> {
    try {
      const response = await axiosInstance.get(`${this.baseUrl}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching matching stats:', error);
      throw error;
    }
  }

  // Availability Alerts
  async getAvailabilityAlerts(): Promise<MatchingApiResponse<AvailabilityAlert[]>> {
    try {
      const response = await axiosInstance.get(`${this.baseUrl}/availability-alerts`);
      return response.data;
    } catch (error) {
      console.error('Error fetching availability alerts:', error);
      throw error;
    }
  }

  async createAvailabilityAlert(alert: Partial<AvailabilityAlert>): Promise<MatchingApiResponse<AvailabilityAlert>> {
    try {
      const response = await axiosInstance.post(`${this.baseUrl}/availability-alerts`, alert);
      return response.data;
    } catch (error) {
      console.error('Error creating availability alert:', error);
      throw error;
    }
  }

  async updateAvailabilityAlert(alertId: string, alert: Partial<AvailabilityAlert>): Promise<MatchingApiResponse<AvailabilityAlert>> {
    try {
      const response = await axiosInstance.put(`${this.baseUrl}/availability-alerts/${alertId}`, alert);
      return response.data;
    } catch (error) {
      console.error('Error updating availability alert:', error);
      throw error;
    }
  }

  async deleteAvailabilityAlert(alertId: string): Promise<MatchingApiResponse<void>> {
    try {
      const response = await axiosInstance.delete(`${this.baseUrl}/availability-alerts/${alertId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting availability alert:', error);
      throw error;
    }
  }

  // Interaction Tracking
  async trackInteraction(
    donationId: string, 
    interactionType: 'viewed' | 'liked' | 'saved' | 'claimed' | 'shared',
    metadata?: Record<string, any>
  ): Promise<MatchingApiResponse<void>> {
    try {
      const response = await axiosInstance.post(`${this.baseUrl}/interactions`, {
        donationId,
        interactionType,
        metadata
      });
      return response.data;
    } catch (error) {
      console.error('Error tracking interaction:', error);
      throw error;
    }
  }

  // Utility Methods
  async refreshMatches(): Promise<MatchingApiResponse<SmartMatch[]>> {
    try {
      const response = await axiosInstance.post(`${this.baseUrl}/refresh-matches`);
      return response.data;
    } catch (error) {
      console.error('Error refreshing matches:', error);
      throw error;
    }
  }

  async clearMatchingHistory(): Promise<MatchingApiResponse<void>> {
    try {
      const response = await axiosInstance.delete(`${this.baseUrl}/matching-history`);
      return response.data;
    } catch (error) {
      console.error('Error clearing matching history:', error);
      throw error;
    }
  }
}

export const matchingService = new MatchingService();