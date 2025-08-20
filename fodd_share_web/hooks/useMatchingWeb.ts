import { useCallback, useState } from 'react';
import matchingService from '../services/matchingService';
import { MatchingPreferences, MatchingFilters } from '../types/matching';

export const useMatchingWeb = () => {
  // State for local management
  const [matches, setMatches] = useState<any[]>([]);
  const [currentMatch, setCurrentMatch] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get smart matches
  const getSmartMatches = useCallback(
    async (preferences: MatchingPreferences) => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await matchingService.getSmartMatches(preferences);
        setMatches(response.matches || []);
        return response;
      } catch (error: any) {
        setError(error.message || 'Failed to get smart matches');
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Search matches
  const searchMatches = useCallback(
    async (filters: MatchingFilters) => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await matchingService.searchMatches(filters);
        setMatches(response.matches || []);
        return response;
      } catch (error: any) {
        setError(error.message || 'Failed to search matches');
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Get personalized recommendations
  const getPersonalizedRecommendations = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await matchingService.getPersonalizedRecommendations();
      return response;
    } catch (error: any) {
      setError(error.message || 'Failed to get personalized recommendations');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get matching insights
  const getMatchingInsights = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await matchingService.getMatchingInsights();
      return response;
    } catch (error: any) {
      setError(error.message || 'Failed to get matching insights');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get matching stats
  const getMatchingStats = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await matchingService.getMatchingStats();
      return response;
    } catch (error: any) {
      setError(error.message || 'Failed to get matching stats');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get matching history
  const getMatchingHistory = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await matchingService.getMatchingHistory();
      return response;
    } catch (error: any) {
      setError(error.message || 'Failed to get matching history');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Clear error
  const clearMatchingError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    matches,
    currentMatch,
    isLoading,
    error,
    loading: isLoading, // Alias for backward compatibility

    // Actions
    getSmartMatches,
    searchMatches,
    getPersonalizedRecommendations,
    getMatchingInsights,
    getMatchingStats,
    getMatchingHistory,

    // Utility actions
    clearError: clearMatchingError,
  };
}; 