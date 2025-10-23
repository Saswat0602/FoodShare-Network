import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';
import { ParamBuilder } from '../utils/paramBuilder';

import { logger } from '../utils/logger';
import {  MatchingPreferences,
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
  // ============================================
  // SMART MATCHING
  // ============================================

  // Get smart matches
  async getSmartMatches(preferences: MatchingPreferences): Promise<MatchingResult> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.MATCHING.SMART_MATCHES, preferences);
      return response.data;
    } catch (error) {
      logger.error('Error getting smart matches:', error);
      throw error;
    }
  }

  // Get personalized recommendations
  async getPersonalizedRecommendations(): Promise<PersonalizedRecommendation[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.PERSONALIZED_RECOMMENDATIONS);
      return response.data;
    } catch (error) {
      logger.error('Error getting personalized recommendations:', error);
      throw error;
    }
  }

  // ============================================
  // SEARCH & FILTERS
  // ============================================

  // Search matches with filters
  async searchMatches(filters: MatchingFilters): Promise<MatchingResult> {
    try {
      // Convert array fields to multiple parameters for proper query string formatting
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach(item => params.append(key, item.toString()));
        } else if (value !== undefined && value !== null) {
          // Handle boolean values properly
          if (typeof value === 'boolean') {
            params.append(key, value.toString());
          } else {
            params.append(key, value.toString());
          }
        }
      });
      
      const response = await axiosInstance.get(`${API_ENDPOINTS.MATCHING.SEARCH}?${params.toString()}`);
      return response.data;
    } catch (error) {
      logger.error('Error searching matches:', error);
      throw error;
    }
  }

  // ============================================
  // INSIGHTS & STATISTICS
  // ============================================

  // Get matching insights
  async getMatchingInsights(): Promise<MatchingInsights> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.INSIGHTS);
      return response.data;
    } catch (error) {
      logger.error('Error getting matching insights:', error);
      throw error;
    }
  }

  // Get matching statistics
  async getMatchingStats(): Promise<MatchingStats> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.STATS);
      return response.data;
    } catch (error) {
      logger.error('Error getting matching stats:', error);
      throw error;
    }
  }

  // Get matching history
  async getMatchingHistory(): Promise<MatchingHistory[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.HISTORY);
      return response.data;
    } catch (error) {
      logger.error('Error getting matching history:', error);
      throw error;
    }
  }

  // ============================================
  // AVAILABILITY ALERTS
  // ============================================

  // Get availability alerts
  async getAvailabilityAlerts(): Promise<AvailabilityAlert[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.AVAILABILITY_ALERTS);
      return response.data;
    } catch (error) {
      logger.error('Error getting availability alerts:', error);
      throw error;
    }
  }

  // Create availability alert
  async createAvailabilityAlert(alert: Partial<AvailabilityAlert>): Promise<AvailabilityAlert> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.MATCHING.AVAILABILITY_ALERTS, alert);
      return response.data;
    } catch (error) {
      logger.error('Error creating availability alert:', error);
      throw error;
    }
  }

  // Update availability alert
  async updateAvailabilityAlert(alertId: string, alert: Partial<AvailabilityAlert>): Promise<AvailabilityAlert> {
    try {
      const response = await axiosInstance.put(`${API_ENDPOINTS.MATCHING.AVAILABILITY_ALERTS}/${alertId}`, alert);
      return response.data;
    } catch (error) {
      logger.error('Error updating availability alert:', error);
      throw error;
    }
  }

  // Delete availability alert
  async deleteAvailabilityAlert(alertId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.MATCHING.AVAILABILITY_ALERTS}/${alertId}`);
      return response.data;
    } catch (error) {
      logger.error('Error deleting availability alert:', error);
      throw error;
    }
  }

  // ============================================
  // PREFERENCES
  // ============================================

  // Get matching preferences
  async getMatchingPreferences(): Promise<MatchingPreferences> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.PREFERENCES);
      return response.data;
    } catch (error) {
      logger.error('Error getting matching preferences:', error);
      throw error;
    }
  }

  // Update matching preferences
  async updateMatchingPreferences(preferences: MatchingPreferences): Promise<MatchingPreferences> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.MATCHING.UPDATE_PREFERENCES, preferences);
      return response.data;
    } catch (error) {
      logger.error('Error updating matching preferences:', error);
      throw error;
    }
  }

  // Create matching preferences
  async createMatchingPreferences(preferences: Partial<MatchingPreferences>): Promise<MatchingPreferences> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.MATCHING.CREATE_PREFERENCES, preferences);
      return response.data;
    } catch (error) {
      logger.error('Error creating matching preferences:', error);
      throw error;
    }
  }

  // Delete matching preferences
  async deleteMatchingPreferences(): Promise<void> {
    try {
      await axiosInstance.delete(API_ENDPOINTS.MATCHING.DELETE_PREFERENCES);
    } catch (error) {
      logger.error('Error deleting matching preferences:', error);
      throw error;
    }
  }

  // Reset matching preferences
  async resetMatchingPreferences(): Promise<MatchingPreferences> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.MATCHING.RESET_PREFERENCES);
      return response.data;
    } catch (error) {
      logger.error('Error resetting matching preferences:', error);
      throw error;
    }
  }

  // ============================================
  // SETTINGS
  // ============================================

  // Get matching settings
  async getMatchingSettings(): Promise<MatchingSettings> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.SETTINGS);
      return response.data;
    } catch (error) {
      logger.error('Error getting matching settings:', error);
      throw error;
    }
  }

  // Update matching settings
  async updateMatchingSettings(settings: Partial<MatchingSettings>): Promise<MatchingSettings> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.MATCHING.SETTINGS, settings);
      return response.data;
    } catch (error) {
      logger.error('Error updating matching settings:', error);
      throw error;
    }
  }

  // ============================================
  // REPORTS
  // ============================================

  // Generate matching report
  async generateMatchingReport(period: { startDate: string; endDate: string }): Promise<MatchingReport> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.MATCHING.GENERATE_REPORT, period);
      return response.data;
    } catch (error) {
      logger.error('Error generating matching report:', error);
      throw error;
    }
  }

  // Get matching reports
  async getMatchingReports(): Promise<MatchingReport[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.REPORTS);
      return response.data;
    } catch (error) {
      logger.error('Error getting matching reports:', error);
      throw error;
    }
  }

  // Download matching report
  async downloadMatchingReport(reportId: string): Promise<{ downloadUrl: string }> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.MATCHING.DOWNLOAD_REPORT}/${reportId}`);
      return response.data;
    } catch (error) {
      logger.error('Error downloading matching report:', error);
      throw error;
    }
  }

  // ============================================
  // LIVE MATCHES
  // ============================================

  // Get live matches
  async getLiveMatches(): Promise<MatchingResult> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.LIVE_MATCHES);
      return response.data;
    } catch (error) {
      logger.error('Error getting live matches:', error);
      throw error;
    }
  }

  // ============================================
  // MATCH ACTIONS
  // ============================================

  // Like a match
  async likeMatch(donationId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.MATCHING.LIKE_MATCH}/${donationId}`);
      return response.data;
    } catch (error) {
      logger.error('Error liking match:', error);
      throw error;
    }
  }

  // Unlike a match
  async unlikeMatch(donationId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.MATCHING.LIKE_MATCH}/${donationId}`);
      return response.data;
    } catch (error) {
      logger.error('Error unliking match:', error);
      throw error;
    }
  }

  // Save a match
  async saveMatch(donationId: string, notes?: string, priority?: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.MATCHING.SAVE_MATCH}/${donationId}`, {
        notes,
        priority
      });
      return response.data;
    } catch (error) {
      logger.error('Error saving match:', error);
      throw error;
    }
  }

  // Unsave a match
  async unsaveMatch(donationId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.MATCHING.SAVE_MATCH}/${donationId}`);
      return response.data;
    } catch (error) {
      logger.error('Error unsaving match:', error);
      throw error;
    }
  }

  // Get saved matches
  async getSavedMatches(): Promise<MatchingResult> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.SAVED_MATCHES);
      return response.data;
    } catch (error) {
      logger.error('Error getting saved matches:', error);
      throw error;
    }
  }

  // ============================================
  // FEEDBACK
  // ============================================

  // Provide match feedback
  async provideMatchFeedback(donationId: string, feedback: {
    rating: number;
    feedback?: string;
    categories?: string[];
    helpful?: boolean;
    wouldClaimAgain?: boolean;
    suggestions?: string;
  }): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.MATCHING.FEEDBACK}/${donationId}`, feedback);
      return response.data;
    } catch (error) {
      logger.error('Error providing match feedback:', error);
      throw error;
    }
  }

  // ============================================
  // LEARNING & IMPROVEMENT
  // ============================================

  // Improve matching algorithm
  async improveMatching(): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.MATCHING.IMPROVE);
      return response.data;
    } catch (error) {
      logger.error('Error improving matching:', error);
      throw error;
    }
  }

  // Get matching suggestions
  async getMatchingSuggestions(): Promise<PersonalizedRecommendation[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.SUGGESTIONS);
      return response.data;
    } catch (error) {
      logger.error('Error getting matching suggestions:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const matchingService = new MatchingService();
export default matchingService; 