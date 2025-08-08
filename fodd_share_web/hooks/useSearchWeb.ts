import { useState, useCallback } from 'react';
import searchService from '../services/searchService';
import { SearchFilters, UserSearchFilters, ClaimSearchFilters } from '../types';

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
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to search donations.';
      setError(errorMessage);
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
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to search users.';
      setError(errorMessage);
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
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to search claims.';
      setError(errorMessage);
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
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get suggestions.';
      setError(errorMessage);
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
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get popular searches.';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Save search query
  const saveSearch = useCallback(async (searchQuery: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.saveSearch(searchQuery);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to save search.';
      setError(errorMessage);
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
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get saved searches.';
      setError(errorMessage);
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