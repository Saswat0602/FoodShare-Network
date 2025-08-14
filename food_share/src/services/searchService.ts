import axiosInstance, { API_ENDPOINTS } from './axiosInstance';

// Types
export interface SearchQuery {
  q: string;
  type?: 'donations' | 'users' | 'claims';
  category?: string;
  subcategory?: string;
  status?: string;
  location?: {
    latitude: number;
    longitude: number;
    radius: number;
  };
  dateRange?: {
    start: string;
    end: string;
  };
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SearchResult {
  id: string;
  type: 'donation' | 'user' | 'claim';
  title: string;
  description?: string;
  category?: string;
  subcategory?: string;
  status?: string;
  location?: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    latitude?: number;
    longitude?: number;
  };
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
    rating?: number;
  };
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

export interface SearchResponse {
  results: SearchResult[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  facets?: {
    categories?: { [key: string]: number };
    statuses?: { [key: string]: number };
    locations?: { [key: string]: number };
  };
}

export interface SearchSuggestion {
  id: string;
  type: 'donation' | 'user';
  title: string;
  category?: string;
  subcategory?: string;
  relevance: number;
}

export interface SavedSearch {
  id: string;
  userId: string;
  name: string;
  query: SearchQuery;
  isActive: boolean;
  lastRun?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SearchAnalytics {
  totalSearches: number;
  uniqueSearchers: number;
  averageResultsPerSearch: number;
  topSearchedTerms: {
    term: string;
    count: number;
  }[];
  searchTrends: {
    date: string;
    searches: number;
    results: number;
  }[];
  popularCategories: {
    category: string;
    searches: number;
  }[];
}

export interface PopularSearch {
  term: string;
  count: number;
  lastSearched: string;
  category?: string;
}

// Search Service Class
class SearchService {
  /**
   * Search donations
   */
  async searchDonations(query: SearchQuery): Promise<SearchResponse> {
    try {
      const params = new URLSearchParams();
      params.append('q', query.q);
      
      if (query.category) params.append('category', query.category);
      if (query.subcategory) params.append('subcategory', query.subcategory);
      if (query.status) params.append('status', query.status);
      if (query.page) params.append('page', query.page.toString());
      if (query.limit) params.append('limit', query.limit.toString());
      if (query.sortBy) params.append('sortBy', query.sortBy);
      if (query.sortOrder) params.append('sortOrder', query.sortOrder);
      if (query.location) {
        params.append('latitude', query.location.latitude.toString());
        params.append('longitude', query.location.longitude.toString());
        params.append('radius', query.location.radius.toString());
      }
      if (query.dateRange) {
        params.append('startDate', query.dateRange.start);
        params.append('endDate', query.dateRange.end);
      }

      const response = await axiosInstance.get<SearchResponse>(
        `${API_ENDPOINTS.SEARCH.DONATIONS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error searching donations:', error);
      throw error;
    }
  }

  /**
   * Search users
   */
  async searchUsers(query: SearchQuery): Promise<SearchResponse> {
    try {
      const params = new URLSearchParams();
      params.append('q', query.q);
      
      if (query.category) params.append('category', query.category);
      if (query.status) params.append('status', query.status);
      if (query.page) params.append('page', query.page.toString());
      if (query.limit) params.append('limit', query.limit.toString());
      if (query.sortBy) params.append('sortBy', query.sortBy);
      if (query.sortOrder) params.append('sortOrder', query.sortOrder);
      if (query.location) {
        params.append('latitude', query.location.latitude.toString());
        params.append('longitude', query.location.longitude.toString());
        params.append('radius', query.location.radius.toString());
      }

      const response = await axiosInstance.get<SearchResponse>(
        `${API_ENDPOINTS.SEARCH.USERS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error searching users:', error);
      throw error;
    }
  }

  /**
   * Search claims
   */
  async searchClaims(query: SearchQuery): Promise<SearchResponse> {
    try {
      const params = new URLSearchParams();
      params.append('q', query.q);
      
      if (query.status) params.append('status', query.status);
      if (query.page) params.append('page', query.page.toString());
      if (query.limit) params.append('limit', query.limit.toString());
      if (query.sortBy) params.append('sortBy', query.sortBy);
      if (query.sortOrder) params.append('sortOrder', query.sortOrder);
      if (query.dateRange) {
        params.append('startDate', query.dateRange.start);
        params.append('endDate', query.dateRange.end);
      }

      const response = await axiosInstance.get<SearchResponse>(
        `${API_ENDPOINTS.SEARCH.CLAIMS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error searching claims:', error);
      throw error;
    }
  }

  /**
   * Get search suggestions
   */
  async getSearchSuggestions(query: string, type: 'donations' | 'users' = 'donations'): Promise<SearchSuggestion[]> {
    try {
      const params = new URLSearchParams();
      params.append('q', query);
      params.append('type', type);

      const response = await axiosInstance.get<SearchSuggestion[]>(
        `${API_ENDPOINTS.SEARCH.SUGGESTIONS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting search suggestions:', error);
      throw error;
    }
  }

  /**
   * Get popular searches
   */
  async getPopularSearches(limit: number = 10): Promise<PopularSearch[]> {
    try {
      const response = await axiosInstance.get<PopularSearch[]>(
        `${API_ENDPOINTS.SEARCH.POPULAR}?limit=${limit}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting popular searches:', error);
      throw error;
    }
  }

  /**
   * Save a search
   */
  async saveSearch(searchData: { name: string; query: SearchQuery }): Promise<SavedSearch> {
    try {
      const response = await axiosInstance.post<SavedSearch>(
        API_ENDPOINTS.SEARCH.SAVE,
        searchData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error saving search:', error);
      throw error;
    }
  }

  /**
   * Get saved searches
   */
  async getSavedSearches(): Promise<SavedSearch[]> {
    try {
      const response = await axiosInstance.get<SavedSearch[]>(
        API_ENDPOINTS.SEARCH.SAVED
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting saved searches:', error);
      throw error;
    }
  }

  /**
   * Delete a saved search
   */
  async deleteSavedSearch(id: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete<{ message: string }>(
        API_ENDPOINTS.SEARCH.DELETE_SAVED(id)
      );
      return response.data;
    } catch (error: any) {
      console.error('Error deleting saved search:', error);
      throw error;
    }
  }

  /**
   * Get search analytics
   */
  async getSearchAnalytics(timeRange: string = '30d'): Promise<SearchAnalytics> {
    try {
      const response = await axiosInstance.get<SearchAnalytics>(
        `${API_ENDPOINTS.SEARCH.ANALYTICS}?timeRange=${timeRange}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting search analytics:', error);
      throw error;
    }
  }

  /**
   * Universal search across all types
   */
  async universalSearch(query: SearchQuery): Promise<{
    donations: SearchResponse;
    users: SearchResponse;
    claims: SearchResponse;
  }> {
    try {
      const [donations, users, claims] = await Promise.all([
        this.searchDonations(query),
        this.searchUsers(query),
        this.searchClaims(query),
      ]);

      return { donations, users, claims };
    } catch (error: any) {
      console.error('Error in universal search:', error);
      throw error;
    }
  }

  /**
   * Advanced search with filters
   */
  async advancedSearch(query: SearchQuery & {
    filters?: {
      verifiedOnly?: boolean;
      hasImages?: boolean;
      withinRadius?: number;
      minRating?: number;
      maxPrice?: number;
    };
  }): Promise<SearchResponse> {
    try {
      const params = new URLSearchParams();
      params.append('q', query.q);
      
      if (query.type) params.append('type', query.type);
      if (query.category) params.append('category', query.category);
      if (query.subcategory) params.append('subcategory', query.subcategory);
      if (query.status) params.append('status', query.status);
      if (query.page) params.append('page', query.page.toString());
      if (query.limit) params.append('limit', query.limit.toString());
      if (query.sortBy) params.append('sortBy', query.sortBy);
      if (query.sortOrder) params.append('sortOrder', query.sortOrder);
      if (query.location) {
        params.append('latitude', query.location.latitude.toString());
        params.append('longitude', query.location.longitude.toString());
        params.append('radius', query.location.radius.toString());
      }
      if (query.dateRange) {
        params.append('startDate', query.dateRange.start);
        params.append('endDate', query.dateRange.end);
      }

      // Add advanced filters
      if (query.filters?.verifiedOnly) params.append('verifiedOnly', 'true');
      if (query.filters?.hasImages) params.append('hasImages', 'true');
      if (query.filters?.withinRadius) params.append('withinRadius', query.filters.withinRadius.toString());
      if (query.filters?.minRating) params.append('minRating', query.filters.minRating.toString());
      if (query.filters?.maxPrice) params.append('maxPrice', query.filters.maxPrice.toString());

      const response = await axiosInstance.get<SearchResponse>(
        `${API_ENDPOINTS.SEARCH.DONATIONS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error in advanced search:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const searchService = new SearchService();
export default searchService; 