import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import searchService from '../services/searchService';
import { 
  SearchFilters,
  UserSearchFilters,
  ClaimSearchFilters,
  DonationSearchResult,
  UserSearchResult,
  ClaimSearchResult,
  SearchSuggestion,
  SavedSearch,
  SearchAnalytics
} from '../types';

export const useSearch = () => {
  const [donationResults, setDonationResults] = useState<DonationSearchResult | null>(null);
  const [userResults, setUserResults] = useState<UserSearchResult | null>(null);
  const [claimResults, setClaimResults] = useState<ClaimSearchResult | null>(null);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  const user = useSelector((state: RootState) => state.auth.user);

  // Search donations
  const searchDonations = useCallback(async (filters: SearchFilters): Promise<DonationSearchResult | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const result = await searchService.searchDonations(filters);
      setDonationResults(result);
      
      // Add to search history
      if (filters.query) {
        setSearchHistory(prev => {
          const newHistory = [filters.query!, ...prev.filter(item => item !== filters.query)];
          return newHistory.slice(0, 10); // Keep only last 10 searches
        });
      }
      
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to search donations');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Search users
  const searchUsers = useCallback(async (filters: UserSearchFilters): Promise<UserSearchResult | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const result = await searchService.searchUsers(filters);
      setUserResults(result);
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to search users');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Search claims
  const searchClaims = useCallback(async (filters: ClaimSearchFilters): Promise<ClaimSearchResult | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const result = await searchService.searchClaims(filters);
      setClaimResults(result);
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to search claims');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Get search suggestions
  const getSearchSuggestions = useCallback(async (query: string, type: 'donations' | 'users' = 'donations'): Promise<SearchSuggestion[]> => {
    if (!query.trim()) {
      setSuggestions([]);
      return [];
    }

    try {
      const result = await searchService.getSearchSuggestions(query, type);
      setSuggestions(result);
      return result;
    } catch (err: any) {
      console.error('Error getting search suggestions:', err);
      return [];
    }
  }, []);

  // Get popular searches
  const getPopularSearches = useCallback(async (): Promise<string[]> => {
    try {
      const result = await searchService.getPopularSearches();
      setPopularSearches(result);
      return result;
    } catch (err: any) {
      console.error('Error getting popular searches:', err);
      return [];
    }
  }, []);

  // Save search query
  const saveSearch = useCallback(async (searchQuery: any): Promise<SavedSearch | null> => {
    if (!user) return null;

    try {
      const result = await searchService.saveSearch(searchQuery);
      setSavedSearches(prev => [result, ...prev]);
      return result;
    } catch (err: any) {
      console.error('Error saving search:', err);
      return null;
    }
  }, [user]);

  // Get saved searches
  const getSavedSearches = useCallback(async (): Promise<SavedSearch[]> => {
    if (!user) return [];

    try {
      const result = await searchService.getSavedSearches();
      setSavedSearches(result);
      return result;
    } catch (err: any) {
      console.error('Error getting saved searches:', err);
      return [];
    }
  }, [user]);

  // Delete saved search
  const deleteSavedSearch = useCallback(async (searchId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      await searchService.deleteSavedSearch(searchId);
      setSavedSearches(prev => prev.filter(search => search.id !== searchId));
      return true;
    } catch (err: any) {
      console.error('Error deleting saved search:', err);
      return false;
    }
  }, [user]);

  // Get search analytics (admin only)
  const getSearchAnalytics = useCallback(async (days?: number): Promise<SearchAnalytics | null> => {
    if (!user) return null;

    try {
      const result = await searchService.getSearchAnalytics(days);
      return result;
    } catch (err: any) {
      console.error('Error getting search analytics:', err);
      return null;
    }
  }, [user]);

  // Advanced search
  const advancedSearch = useCallback(async (filters: SearchFilters): Promise<DonationSearchResult | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const result = await searchService.advancedSearch(filters);
      setDonationResults(result);
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to perform advanced search');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Search by location
  const searchByLocation = useCallback(async (latitude: number, longitude: number, radius: number = 10): Promise<DonationSearchResult | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const result = await searchService.searchByLocation(latitude, longitude, radius);
      setDonationResults(result);
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to search by location');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Search by category
  const searchByCategory = useCallback(async (category: string): Promise<DonationSearchResult | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const result = await searchService.searchByCategory(category);
      setDonationResults(result);
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to search by category');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Search by urgency
  const searchByUrgency = useCallback(async (urgency: string): Promise<DonationSearchResult | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const result = await searchService.searchByUrgency(urgency);
      setDonationResults(result);
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to search by urgency');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Clear results
  const clearResults = useCallback(() => {
    setDonationResults(null);
    setUserResults(null);
    setClaimResults(null);
    setSuggestions([]);
  }, []);

  // Load initial data
  useEffect(() => {
    if (user) {
      // Call service functions directly instead of using hook functions to prevent infinite loop
      searchService.getPopularSearches().then(setPopularSearches).catch(console.error);
      searchService.getSavedSearches().then(setSavedSearches).catch(console.error);
    }
  }, [user]); // Only depend on user, not on functions

  return {
    // Results
    donationResults,
    userResults,
    claimResults,
    suggestions,
    popularSearches,
    savedSearches,
    searchHistory,
    
    // State
    loading,
    error,
    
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
    clearError,
    clearResults,
  };
}; 