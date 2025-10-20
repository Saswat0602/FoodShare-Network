import { useState, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import searchService from '../services/searchService';

import { logger } from '../utils/logger';

import { SearchQuery,
  SearchResponse,
  SearchSuggestion,
  SavedSearch,
  SearchAnalytics,
  PopularSearch,
} from '../types/search';
import { RootState } from '../redux/store';

export const useSearch = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [analytics, setAnalytics] = useState<SearchAnalytics | null>(null);
  const [popularSearches, setPopularSearches] = useState<PopularSearch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Search donations
  const searchDonations = useCallback(async (query: SearchQuery): Promise<SearchResponse> => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.searchDonations(query);
      setSearchResults(response);
      
      // Add to recent searches
      if (query.q.trim()) {
        setRecentSearches(prev => {
          const newSearches = [query.q, ...prev.filter(s => s !== query.q)].slice(0, 10);
          return newSearches;
        });
      }
      
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to search donations';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Search users
  const searchUsers = useCallback(async (query: SearchQuery): Promise<SearchResponse> => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.searchUsers(query);
      setSearchResults(response);
      
      // Add to recent searches
      if (query.q.trim()) {
        setRecentSearches(prev => {
          const newSearches = [query.q, ...prev.filter(s => s !== query.q)].slice(0, 10);
          return newSearches;
        });
      }
      
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to search users';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Search claims
  const searchClaims = useCallback(async (query: SearchQuery): Promise<SearchResponse> => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchService.searchClaims(query);
      setSearchResults(response);
      
      // Add to recent searches
      if (query.q.trim()) {
        setRecentSearches(prev => {
          const newSearches = [query.q, ...prev.filter(s => s !== query.q)].slice(0, 10);
          return newSearches;
        });
      }
      
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to search claims';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get search suggestions
  const getSearchSuggestions = useCallback(async (query: string, type: 'donations' | 'users' = 'donations'): Promise<SearchSuggestion[]> => {
    if (!query.trim()) {
      setSuggestions([]);
      return [];
    }

    try {
      const suggestions = await searchService.getSearchSuggestions(query);
      setSuggestions(suggestions);
      return suggestions;
    } catch (err: any) {
      logger.error('Error getting search suggestions:', err);
      return [];
    }
  }, []);

  // Get popular searches
  const getPopularSearches = useCallback(async (limit: number = 10): Promise<PopularSearch[]> => {
    setLoading(true);
    setError(null);
    try {
      const popular = await searchService.getPopularSearches();
      setPopularSearches(popular);
      return popular;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get popular searches';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Save search
  const saveSearch = useCallback(async (name: string, query: SearchQuery): Promise<SavedSearch> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const savedSearch = await searchService.saveSearch({ 
        name, 
        query, 
        userId: user?.id || '', 
        isActive: true 
      });
      setSavedSearches(prev => [savedSearch, ...prev]);
      return savedSearch;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to save search';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get saved searches
  const getSavedSearches = useCallback(async (): Promise<SavedSearch[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const saved = await searchService.getSavedSearches();
      setSavedSearches(saved);
      return saved;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get saved searches';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Delete saved search
  const deleteSavedSearch = useCallback(async (id: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      await searchService.deleteSavedSearch(id);
      setSavedSearches(prev => prev.filter(search => search.id !== id));
      return { message: 'Search deleted successfully' };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to delete saved search';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get search analytics
  const getSearchAnalytics = useCallback(async (timeRange: string = '30d'): Promise<SearchAnalytics> => {
    setLoading(true);
    setError(null);
    try {
      // Note: getSearchAnalytics with timeRange not available in current service
      const searchAnalytics = await searchService.getSearchAnalytics();
      setAnalytics(searchAnalytics);
      return searchAnalytics;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get search analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Universal search
  const universalSearch = useCallback(async (query: SearchQuery): Promise<{
    donations: SearchResponse;
    users: SearchResponse;
    claims: SearchResponse;
  }> => {
    setLoading(true);
    setError(null);
    try {
      // Note: universalSearch method not available in current service
      // Using individual search methods instead
      const [donations, users, claims] = await Promise.all([
        searchService.searchDonations(query),
        searchService.searchUsers(query),
        searchService.searchClaims(query)
      ]);
      
      // Add to recent searches
      if (query.q.trim()) {
        setRecentSearches(prev => {
          const newSearches = [query.q, ...prev.filter(s => s !== query.q)].slice(0, 10);
          return newSearches;
        });
      }
      
      return { donations, users, claims };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to perform universal search';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Advanced search
  const advancedSearch = useCallback(async (query: SearchQuery & {
    filters?: {
      verifiedOnly?: boolean;
      hasImages?: boolean;
      withinRadius?: number;
      minRating?: number;
      maxPrice?: number;
    };
  }): Promise<SearchResponse> => {
    setLoading(true);
    setError(null);
    try {
      // Note: advancedSearch method not available in current service
      // Using globalSearch instead
      const response = await searchService.globalSearch(query);
      setSearchResults(response);
      
      // Add to recent searches
      if (query.q.trim()) {
        setRecentSearches(prev => {
          const newSearches = [query.q, ...prev.filter(s => s !== query.q)].slice(0, 10);
          return newSearches;
        });
      }
      
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to perform advanced search';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Clear search results
  const clearSearchResults = useCallback(() => {
    setSearchResults(null);
    setSuggestions([]);
    setError(null);
  }, []);

  // Clear recent searches
  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  // Load initial data
  useEffect(() => {
    if (user?.id) {
      getSavedSearches();
      getPopularSearches();
    }
  }, [user?.id, getSavedSearches, getPopularSearches]);

  return {
    // Data
    searchResults,
    suggestions,
    savedSearches,
    analytics,
    popularSearches,
    recentSearches,
    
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
    universalSearch,
    advancedSearch,
    clearSearchResults,
    clearRecentSearches,
    
    // State
    loading,
    error,
    clearError: () => setError(null),
  };
}; 