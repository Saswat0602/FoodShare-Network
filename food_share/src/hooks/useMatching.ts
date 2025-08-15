import { useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import matchingService from '../services/matchingService';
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
import { RootState } from '../redux/store';

export const useMatching = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ============================================
  // SMART MATCHING
  // ============================================

  // Get smart matches
  const getSmartMatches = useCallback(async (preferences: MatchingPreferences): Promise<MatchingResult> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await matchingService.getSmartMatches(preferences);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get smart matches';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get personalized recommendations
  const getPersonalizedRecommendations = useCallback(async (): Promise<PersonalizedRecommendation[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const recommendations = await matchingService.getPersonalizedRecommendations();
      return recommendations;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get personalized recommendations';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // SEARCH & FILTERS
  // ============================================

  // Search matches with filters
  const searchMatches = useCallback(async (filters: MatchingFilters): Promise<MatchingResult> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await matchingService.searchMatches(filters);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to search matches';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // INSIGHTS & STATISTICS
  // ============================================

  // Get matching insights
  const getMatchingInsights = useCallback(async (): Promise<MatchingInsights> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const insights = await matchingService.getMatchingInsights();
      return insights;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get matching insights';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get matching statistics
  const getMatchingStats = useCallback(async (): Promise<MatchingStats> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const stats = await matchingService.getMatchingStats();
      return stats;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get matching stats';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get matching history
  const getMatchingHistory = useCallback(async (): Promise<MatchingHistory[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const history = await matchingService.getMatchingHistory();
      return history;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get matching history';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // AVAILABILITY ALERTS
  // ============================================

  // Get availability alerts
  const getAvailabilityAlerts = useCallback(async (): Promise<AvailabilityAlert[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const alerts = await matchingService.getAvailabilityAlerts();
      return alerts;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get availability alerts';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Create availability alert
  const createAvailabilityAlert = useCallback(async (alert: Partial<AvailabilityAlert>): Promise<AvailabilityAlert> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const newAlert = await matchingService.createAvailabilityAlert(alert);
      return newAlert;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to create availability alert';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Update availability alert
  const updateAvailabilityAlert = useCallback(async (alertId: string, alert: Partial<AvailabilityAlert>): Promise<AvailabilityAlert> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedAlert = await matchingService.updateAvailabilityAlert(alertId, alert);
      return updatedAlert;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update availability alert';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Delete availability alert
  const deleteAvailabilityAlert = useCallback(async (alertId: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await matchingService.deleteAvailabilityAlert(alertId);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to delete availability alert';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // PREFERENCES
  // ============================================

  // Get matching preferences
  const getMatchingPreferences = useCallback(async (): Promise<MatchingPreferences> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const preferences = await matchingService.getMatchingPreferences();
      return preferences;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get matching preferences';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Update matching preferences
  const updateMatchingPreferences = useCallback(async (preferences: MatchingPreferences): Promise<MatchingPreferences> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedPreferences = await matchingService.updateMatchingPreferences(preferences);
      return updatedPreferences;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update matching preferences';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Reset matching preferences
  const resetMatchingPreferences = useCallback(async (): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await matchingService.resetMatchingPreferences();
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to reset matching preferences';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // SETTINGS
  // ============================================

  // Get matching settings
  const getMatchingSettings = useCallback(async (): Promise<MatchingSettings> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const settings = await matchingService.getMatchingSettings();
      return settings;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get matching settings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Update matching settings
  const updateMatchingSettings = useCallback(async (settings: Partial<MatchingSettings>): Promise<MatchingSettings> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedSettings = await matchingService.updateMatchingSettings(settings);
      return updatedSettings;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update matching settings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // REPORTS
  // ============================================

  // Generate matching report
  const generateMatchingReport = useCallback(async (period: { startDate: string; endDate: string }): Promise<MatchingReport> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const report = await matchingService.generateMatchingReport(period);
      return report;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to generate matching report';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get matching reports
  const getMatchingReports = useCallback(async (): Promise<MatchingReport[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const reports = await matchingService.getMatchingReports();
      return reports;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get matching reports';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Download matching report
  const downloadMatchingReport = useCallback(async (reportId: string): Promise<{ downloadUrl: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await matchingService.downloadMatchingReport(reportId);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to download matching report';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // LIVE MATCHES
  // ============================================

  // Get live matches
  const getLiveMatches = useCallback(async (): Promise<MatchingResult> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const matches = await matchingService.getLiveMatches();
      return matches;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get live matches';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // MATCH ACTIONS
  // ============================================

  // Like a match
  const likeMatch = useCallback(async (donationId: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await matchingService.likeMatch(donationId);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to like match';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Unlike a match
  const unlikeMatch = useCallback(async (donationId: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await matchingService.unlikeMatch(donationId);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to unlike match';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Save a match
  const saveMatch = useCallback(async (donationId: string, notes?: string, priority?: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await matchingService.saveMatch(donationId, notes, priority);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to save match';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Unsave a match
  const unsaveMatch = useCallback(async (donationId: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await matchingService.unsaveMatch(donationId);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to unsave match';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get saved matches
  const getSavedMatches = useCallback(async (): Promise<MatchingResult> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const matches = await matchingService.getSavedMatches();
      return matches;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get saved matches';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // FEEDBACK
  // ============================================

  // Provide match feedback
  const provideMatchFeedback = useCallback(async (donationId: string, feedback: {
    rating: number;
    feedback?: string;
    categories?: string[];
    helpful?: boolean;
    wouldClaimAgain?: boolean;
    suggestions?: string;
  }): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await matchingService.provideMatchFeedback(donationId, feedback);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to provide match feedback';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // LEARNING & IMPROVEMENT
  // ============================================

  // Improve matching algorithm
  const improveMatching = useCallback(async (): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await matchingService.improveMatching();
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to improve matching';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get matching suggestions
  const getMatchingSuggestions = useCallback(async (): Promise<PersonalizedRecommendation[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const suggestions = await matchingService.getMatchingSuggestions();
      return suggestions;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get matching suggestions';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    loading,
    error,
    clearError,

    // Smart Matching
    getSmartMatches,
    getPersonalizedRecommendations,

    // Search & Filters
    searchMatches,

    // Insights & Statistics
    getMatchingInsights,
    getMatchingStats,
    getMatchingHistory,

    // Availability Alerts
    getAvailabilityAlerts,
    createAvailabilityAlert,
    updateAvailabilityAlert,
    deleteAvailabilityAlert,

    // Preferences
    getMatchingPreferences,
    updateMatchingPreferences,
    resetMatchingPreferences,

    // Settings
    getMatchingSettings,
    updateMatchingSettings,

    // Reports
    generateMatchingReport,
    getMatchingReports,
    downloadMatchingReport,

    // Live Matches
    getLiveMatches,

    // Match Actions
    likeMatch,
    unlikeMatch,
    saveMatch,
    unsaveMatch,
    getSavedMatches,

    // Feedback
    provideMatchFeedback,

    // Learning & Improvement
    improveMatching,
    getMatchingSuggestions,
  };
}; 