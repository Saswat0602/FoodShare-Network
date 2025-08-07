import { useState, useEffect, useCallback } from 'react';
import { matchingService } from '../services/matchingService';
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

export const useMatching = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<MatchingResult | null>(null);
  const [recommendations, setRecommendations] = useState<PersonalizedRecommendation[]>([]);
  const [insights, setInsights] = useState<MatchingInsights | null>(null);
  const [stats, setStats] = useState<MatchingStats | null>(null);
  const [history, setHistory] = useState<MatchingHistory[]>([]);
  const [alerts, setAlerts] = useState<AvailabilityAlert[]>([]);
  const [preferences, setPreferences] = useState<MatchingPreferences | null>(null);
  const [settings, setSettings] = useState<MatchingSettings | null>(null);

  // Smart Matching
  const getSmartMatches = useCallback(async (preferences: MatchingPreferences) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.getSmartMatches(preferences);
      setMatches(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get smart matches';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getPersonalizedRecommendations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.getPersonalizedRecommendations();
      setRecommendations(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get personalized recommendations';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const searchMatches = useCallback(async (filters: MatchingFilters) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.searchMatches(filters);
      setMatches(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search matches';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Matching Insights
  const getMatchingInsights = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.getMatchingInsights();
      setInsights(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get matching insights';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getMatchingStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.getMatchingStats();
      setStats(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get matching stats';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getMatchingHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.getMatchingHistory();
      setHistory(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get matching history';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Availability Alerts
  const getAvailabilityAlerts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.getAvailabilityAlerts();
      setAlerts(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get availability alerts';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createAvailabilityAlert = useCallback(async (alert: Partial<AvailabilityAlert>) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.createAvailabilityAlert(alert);
      // Refresh alerts list
      await getAvailabilityAlerts();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create availability alert';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [getAvailabilityAlerts]);

  const updateAvailabilityAlert = useCallback(async (alertId: string, updates: Partial<AvailabilityAlert>) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.updateAvailabilityAlert(alertId, updates);
      // Refresh alerts list
      await getAvailabilityAlerts();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update availability alert';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [getAvailabilityAlerts]);

  const deleteAvailabilityAlert = useCallback(async (alertId: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.deleteAvailabilityAlert(alertId);
      // Refresh alerts list
      await getAvailabilityAlerts();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete availability alert';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [getAvailabilityAlerts]);

  // Matching Preferences
  const getMatchingPreferences = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.getMatchingPreferences();
      setPreferences(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get matching preferences';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateMatchingPreferences = useCallback(async (preferences: Partial<MatchingPreferences>) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.updateMatchingPreferences(preferences);
      setPreferences(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update matching preferences';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const resetMatchingPreferences = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.resetMatchingPreferences();
      setPreferences(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reset matching preferences';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Matching Settings
  const getMatchingSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.getMatchingSettings();
      setSettings(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get matching settings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateMatchingSettings = useCallback(async (settings: Partial<MatchingSettings>) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.updateMatchingSettings(settings);
      setSettings(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update matching settings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Matching Reports
  const generateMatchingReport = useCallback(async (period: { startDate: string; endDate: string }) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.generateMatchingReport(period);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate matching report';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getMatchingReports = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.getMatchingReports();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get matching reports';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const downloadMatchingReport = useCallback(async (reportId: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.downloadMatchingReport(reportId);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to download matching report';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Real-time Matching
  const getLiveMatches = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.getLiveMatches();
      setMatches(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get live matches';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const subscribeToMatches = useCallback(async (callback: (matches: MatchingResult) => void) => {
    try {
      await matchingService.subscribeToMatches(callback);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to subscribe to matches';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Match Actions
  const likeMatch = useCallback(async (donationId: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.likeMatch(donationId);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to like match';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const unlikeMatch = useCallback(async (donationId: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.unlikeMatch(donationId);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to unlike match';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const saveMatch = useCallback(async (donationId: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.saveMatch(donationId);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save match';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const unsaveMatch = useCallback(async (donationId: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.unsaveMatch(donationId);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to unsave match';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getSavedMatches = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.getSavedMatches();
      setMatches(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get saved matches';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Match Feedback
  const provideMatchFeedback = useCallback(async (donationId: string, feedback: {
    rating: number;
    comment?: string;
    wasHelpful: boolean;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.provideMatchFeedback(donationId, feedback);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to provide match feedback';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Match Learning
  const improveMatching = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.improveMatching();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to improve matching';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getMatchingSuggestions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchingService.getMatchingSuggestions();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get matching suggestions';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    loading,
    error,
    matches,
    recommendations,
    insights,
    stats,
    history,
    alerts,
    preferences,
    settings,

    // Smart Matching
    getSmartMatches,
    getPersonalizedRecommendations,
    searchMatches,

    // Matching Insights
    getMatchingInsights,
    getMatchingStats,
    getMatchingHistory,

    // Availability Alerts
    getAvailabilityAlerts,
    createAvailabilityAlert,
    updateAvailabilityAlert,
    deleteAvailabilityAlert,

    // Matching Preferences
    getMatchingPreferences,
    updateMatchingPreferences,
    resetMatchingPreferences,

    // Matching Settings
    getMatchingSettings,
    updateMatchingSettings,

    // Matching Reports
    generateMatchingReport,
    getMatchingReports,
    downloadMatchingReport,

    // Real-time Matching
    getLiveMatches,
    subscribeToMatches,

    // Match Actions
    likeMatch,
    unlikeMatch,
    saveMatch,
    unsaveMatch,
    getSavedMatches,

    // Match Feedback
    provideMatchFeedback,

    // Match Learning
    improveMatching,
    getMatchingSuggestions,

    // Utilities
    clearError,
  };
}; 