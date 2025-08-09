import { useState, useCallback } from 'react';
import matchingService from '../services/matchingService';
import { MatchingPreferences, MatchingFilters } from '../types';
import { getErrorMessage } from '@/utils/errorUtils';

export const useMatchingWeb = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get smart matches
  const getSmartMatches = useCallback(async (preferences: MatchingPreferences) => {
    setLoading(true);
    setError(null);
    try {
      const response = await matchingService.getSmartMatches(preferences);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch smart matches.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Search matches
  const searchMatches = useCallback(async (filters: MatchingFilters) => {
    setLoading(true);
    setError(null);
    try {
      const response = await matchingService.searchMatches(filters);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to search matches.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get personalized recommendations
  const getPersonalizedRecommendations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await matchingService.getPersonalizedRecommendations();
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch personalized recommendations.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get live matches
  const getLiveMatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await matchingService.getLiveMatches();
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch live matches.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get saved matches
  const getSavedMatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await matchingService.getSavedMatches();
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch saved matches.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get matching suggestions
  const getMatchingSuggestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await matchingService.getMatchingSuggestions();
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch matching suggestions.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    getSmartMatches,
    searchMatches,
    getPersonalizedRecommendations,
    getLiveMatches,
    getSavedMatches,
    getMatchingSuggestions,
    clearError: () => setError(null),
  };
}; 