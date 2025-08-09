import { useState, useCallback } from 'react';
import searchService from '../services/searchService';
import { SearchFilters, UserSearchFilters, ClaimSearchFilters } from '../types';
import { getErrorMessage } from '@/utils/errorUtils';

export const useSearchWeb = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Search donations
  const searchDonations = useCallback(async (searchParams: SearchFilters) => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.searchDonations(searchParams);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to search donations.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Search users
  const searchUsers = useCallback(async (searchParams: UserSearchFilters) => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.searchUsers(searchParams);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to search users.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Search claims
  const searchClaims = useCallback(async (searchParams: ClaimSearchFilters) => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.searchClaims(searchParams);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to search claims.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get search suggestions
  const getSearchSuggestions = useCallback(async (query: string, type: 'donations' | 'users' = 'donations') => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.getSearchSuggestions(query, type);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to get suggestions.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get popular searches
  const getPopularSearches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.getPopularSearches();
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to get popular searches.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Save search query
  const saveSearch = useCallback(async (searchQuery: Record<string, unknown>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.saveSearch(searchQuery);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to save search.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get saved searches
  const getSavedSearches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.getSavedSearches();
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to get saved searches.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    searchDonations,
    searchUsers,
    searchClaims,
    getSearchSuggestions,
    getPopularSearches,
    saveSearch,
    getSavedSearches,
    clearError: () => setError(null),
  };
}; 