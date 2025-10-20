import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';
import { ParamBuilder } from '../utils/paramBuilder';

import { logger } from '../utils/logger';
import { SearchQuery,
  SearchResultItem,
  SearchResponse,
  SearchSuggestion,
  SavedSearch,
  SearchAnalytics,
  PopularSearch
} from '../types/search';

// Search Service Class
class SearchService {
  /**
   * Search donations
   */
  async searchDonations(query: SearchQuery): Promise<SearchResponse> {
    try {
      const params = ParamBuilder.buildSimpleParams(query);
      const response = await axiosInstance.get<SearchResponse>(
        `${API_ENDPOINTS.SEARCH.DONATIONS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error searching donations:', error);
      throw error;
    }
  }

  /**
   * Search users
   */
  async searchUsers(query: SearchQuery): Promise<SearchResponse> {
    try {
      const params = ParamBuilder.buildSimpleParams(query);
      const response = await axiosInstance.get<SearchResponse>(
        `${API_ENDPOINTS.SEARCH.USERS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error searching users:', error);
      throw error;
    }
  }

  /**
   * Search claims
   */
  async searchClaims(query: SearchQuery): Promise<SearchResponse> {
    try {
      const params = ParamBuilder.buildSimpleParams(query);
      const response = await axiosInstance.get<SearchResponse>(
        `${API_ENDPOINTS.SEARCH.CLAIMS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error searching claims:', error);
      throw error;
    }
  }

  /**
   * Global search across all types
   */
  async globalSearch(query: SearchQuery): Promise<SearchResponse> {
    try {
      const params = ParamBuilder.buildSimpleParams(query);
      const response = await axiosInstance.get<SearchResponse>(
        `${API_ENDPOINTS.SEARCH.GLOBAL}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error performing global search:', error);
      throw error;
    }
  }

  /**
   * Get search suggestions
   */
  async getSearchSuggestions(query: string): Promise<SearchSuggestion[]> {
    try {
      const response = await axiosInstance.get<SearchSuggestion[]>(
        `${API_ENDPOINTS.SEARCH.SUGGESTIONS}?q=${encodeURIComponent(query)}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting search suggestions:', error);
      throw error;
    }
  }

  /**
   * Get popular searches
   */
  async getPopularSearches(): Promise<PopularSearch[]> {
    try {
      const response = await axiosInstance.get<PopularSearch[]>(
        API_ENDPOINTS.SEARCH.POPULAR
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting popular searches:', error);
      throw error;
    }
  }

  /**
   * Save a search
   */
  async saveSearch(savedSearch: Omit<SavedSearch, 'id' | 'createdAt' | 'updatedAt'>): Promise<SavedSearch> {
    try {
      const response = await axiosInstance.post<SavedSearch>(
        API_ENDPOINTS.SEARCH.SAVE,
        savedSearch
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error saving search:', error);
      throw error;
    }
  }

  /**
   * Get saved searches for user
   */
  async getSavedSearches(): Promise<SavedSearch[]> {
    try {
      const response = await axiosInstance.get<SavedSearch[]>(
        API_ENDPOINTS.SEARCH.SAVED
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting saved searches:', error);
      throw error;
    }
  }

  /**
   * Delete a saved search
   */
  async deleteSavedSearch(searchId: string): Promise<void> {
    try {
      await axiosInstance.delete(`${API_ENDPOINTS.SEARCH.DELETE_SAVED}/${searchId}`);
    } catch (error: any) {
      logger.error('Error deleting saved search:', error);
      throw error;
    }
  }

  /**
   * Get search analytics
   */
  async getSearchAnalytics(): Promise<SearchAnalytics> {
    try {
      const response = await axiosInstance.get<SearchAnalytics>(
        API_ENDPOINTS.SEARCH.ANALYTICS
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting search analytics:', error);
      throw error;
    }
  }

  // Note: Some endpoints like HISTORY, CLEAR_HISTORY, TRENDING, RECOMMENDATIONS, FILTERS, STATS
  // are not available in the current API_ENDPOINTS configuration
  // These methods can be implemented when the backend endpoints are available
}

export default new SearchService(); 