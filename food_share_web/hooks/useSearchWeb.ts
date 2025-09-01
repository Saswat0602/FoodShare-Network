import { useCallback, useState } from 'react';
import searchService from '../services/searchService';
import { SearchFilters, UserSearchFilters, ClaimSearchFilters } from '../types/search';

export const useSearchWeb = () => {
  // State for local management
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setSearchFilters] = useState<SearchFilters>({});

  // Search donations
  const searchDonations = useCallback(
    async (filters: SearchFilters) => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await searchService.searchDonations(filters);
        setSearchResults(response.data || []);
        return response;
      } catch (error: any) {
        setError(error.message || 'Failed to search donations');
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Search users
  const searchUsers = useCallback(
    async (filters: UserSearchFilters) => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await searchService.searchUsers(filters);
        setSearchResults(response.data || []);
        return response;
      } catch (error: any) {
        setError(error.message || 'Failed to search users');
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Search claims
  const searchClaims = useCallback(
    async (filters: ClaimSearchFilters) => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await searchService.searchClaims(filters);
        setSearchResults(response.data || []);
        return response;
      } catch (error: any) {
        setError(error.message || 'Failed to search claims');
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Get search suggestions
  const getSearchSuggestions = useCallback(
    async (query: string, type: 'donations' | 'users' = 'donations') => {
      try {
        return await searchService.getSearchSuggestions(query, type);
      } catch (error: any) {
        console.error('Error getting search suggestions:', error);
        throw error;
      }
    },
    []
  );

  // Get popular searches
  const getPopularSearches = useCallback(async () => {
    try {
      return await searchService.getPopularSearches();
    } catch (error: any) {
      console.error('Error getting popular searches:', error);
      throw error;
    }
  }, []);

  // Save search
  const saveSearch = useCallback(
    async (searchQuery: SearchFilters & { name?: string }) => {
      try {
        return await searchService.saveSearch(searchQuery);
      } catch (error: any) {
        console.error('Error saving search:', error);
        throw error;
      }
    },
    []
  );

  // Get saved searches
  const getSavedSearches = useCallback(async () => {
    try {
      return await searchService.getSavedSearches();
    } catch (error: any) {
      console.error('Error getting saved searches:', error);
      throw error;
    }
  }, []);

  // Delete saved search
  const deleteSavedSearch = useCallback(
    async (searchId: string) => {
      try {
        return await searchService.deleteSavedSearch(searchId);
      } catch (error: any) {
        console.error('Error deleting saved search:', error);
        throw error;
      }
    },
    []
  );

  // Get search analytics
  const getSearchAnalytics = useCallback(
    async (days?: number) => {
      try {
        return await searchService.getSearchAnalytics(days);
      } catch (error: any) {
        console.error('Error getting search analytics:', error);
        throw error;
      }
    },
    []
  );

  // Advanced search
  const advancedSearch = useCallback(
    async (filters: SearchFilters) => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await searchService.advancedSearch(filters);
        setSearchResults(response.data || []);
        return response;
      } catch (error: any) {
        setError(error.message || 'Failed to perform advanced search');
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Search by location
  const searchByLocation = useCallback(
    async (latitude: number, longitude: number, radius: number = 10) => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await searchService.searchByLocation(latitude, longitude, radius);
        setSearchResults(response.data || []);
        return response;
      } catch (error: any) {
        setError(error.message || 'Failed to search by location');
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Search by category
  const searchByCategory = useCallback(
    async (category: string) => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await searchService.searchByCategory(category);
        setSearchResults(response.data || []);
        return response;
      } catch (error: any) {
        setError(error.message || 'Failed to search by category');
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Search by urgency
  const searchByUrgency = useCallback(
    async (urgency: string) => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await searchService.searchByUrgency(urgency);
        setSearchResults(response.data || []);
        return response;
      } catch (error: any) {
        setError(error.message || 'Failed to search by urgency');
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Clear search results
  const clearSearchResults = useCallback(() => {
    setSearchResults([]);
    setError(null);
  }, []);

  // Clear error
  const clearSearchError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    searchResults,
    isLoading,
    error,
    filters,
    loading: isLoading, // Alias for backward compatibility

    // Actions
    searchDonations,
    searchUsers,
    searchClaims,
    getSearchSuggestions,
    getPopularSearches,
    saveSearch,
    getSavedSearches,
    deleteSavedSearch,
    getSearchAnalytics,
    advancedSearch,
    searchByLocation,
    searchByCategory,
    searchByUrgency,

    // Utility actions
    setFilters: setSearchFilters,
    clearResults: clearSearchResults,
    clearError: clearSearchError,
  };
}; 