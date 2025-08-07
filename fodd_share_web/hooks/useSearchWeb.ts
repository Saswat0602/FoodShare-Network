import { useState, useCallback } from 'react';
import searchService from '../services/searchService';

export const useSearchWeb = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Search donations
  const searchDonations = useCallback(async (searchParams: any) => {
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
  const searchUsers = useCallback(async (searchParams: any) => {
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

  // Get search suggestions
  const getSearchSuggestions = useCallback(async (query: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.getSuggestions(query);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get suggestions.';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get trending searches
  const getTrendingSearches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.getTrendingSearches();
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get trending searches.';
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
    getSearchSuggestions,
    getTrendingSearches,
    clearError: () => setError(null),
  };
}; 