import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { 
  SearchFilters,
  UserSearchFilters,
  ClaimSearchFilters,
  DonationSearchResult,
  UserSearchResult,
  ClaimSearchResult,
  SearchSuggestion,
  PopularSearch,
  SavedSearch,
  SearchAnalytics
} from '../types';

export interface SearchQuery {
  query: string;
  filters?: SearchFilters;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

class SearchService {
  // Search donations
  async searchDonations(filters: SearchFilters): Promise<DonationSearchResult> {
    try {
      const params = new URLSearchParams();
      
      if (filters.query) params.append('query', filters.query);
      if (filters.category) filters.category.forEach(cat => params.append('category', cat));
      if (filters.urgency) filters.urgency.forEach(urg => params.append('urgency', urg));
      if (filters.latitude) params.append('latitude', filters.latitude.toString());
      if (filters.longitude) params.append('longitude', filters.longitude.toString());
      if (filters.radius) params.append('radius', filters.radius.toString());
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
      if (filters.minQuantity) params.append('minQuantity', filters.minQuantity.toString());
      if (filters.maxQuantity) params.append('maxQuantity', filters.maxQuantity.toString());
      if (filters.requiresTransport !== undefined) params.append('requiresTransport', filters.requiresTransport.toString());
      if (filters.requiresRefrigeration !== undefined) params.append('requiresRefrigeration', filters.requiresRefrigeration.toString());
      if (filters.dietaryInfo) filters.dietaryInfo.forEach(diet => params.append('dietaryInfo', diet));
      if (filters.allergens) filters.allergens.forEach(allergen => params.append('allergens', allergen));
      if (filters.availableFrom) params.append('availableFrom', filters.availableFrom);
      if (filters.availableUntil) params.append('availableUntil', filters.availableUntil);

      const response = await axiosInstance.get(`${API_ENDPOINTS.SEARCH.DONATIONS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error searching donations:', error);
      throw error;
    }
  }

  // Search users
  async searchUsers(filters: UserSearchFilters): Promise<UserSearchResult> {
    try {
      const params = new URLSearchParams();
      
      if (filters.query) params.append('query', filters.query);
      if (filters.role) params.append('role', filters.role);
      if (filters.userType) params.append('userType', filters.userType);
      if (filters.latitude) params.append('latitude', filters.latitude.toString());
      if (filters.longitude) params.append('longitude', filters.longitude.toString());
      if (filters.radius) params.append('radius', filters.radius.toString());
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.isVerified !== undefined) params.append('isVerified', filters.isVerified.toString());
      if (filters.minRating) params.append('minRating', filters.minRating.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.SEARCH.USERS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error searching users:', error);
      throw error;
    }
  }

  // Search claims
  async searchClaims(filters: ClaimSearchFilters): Promise<ClaimSearchResult> {
    try {
      const params = new URLSearchParams();
      
      if (filters.status) params.append('status', filters.status);
      if (filters.claimantId) params.append('claimantId', filters.claimantId);
      if (filters.donorId) params.append('donorId', filters.donorId);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.SEARCH.CLAIMS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error searching claims:', error);
      throw error;
    }
  }

  // Get search suggestions
  async getSearchSuggestions(query: string, type: 'donations' | 'users' = 'donations'): Promise<SearchSuggestion[]> {
    try {
      const params = new URLSearchParams();
      params.append('query', query);
      params.append('type', type);

      const response = await axiosInstance.get(`${API_ENDPOINTS.SEARCH.SUGGESTIONS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting search suggestions:', error);
      throw error;
    }
  }

  // Get popular searches
  async getPopularSearches(): Promise<string[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.SEARCH.POPULAR);
      return response.data;
    } catch (error) {
      console.error('Error getting popular searches:', error);
      throw error;
    }
  }

  // Save search query
  async saveSearch(searchQuery: SearchQuery): Promise<SavedSearch> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.SEARCH.SAVE, searchQuery);
      return response.data;
    } catch (error) {
      console.error('Error saving search:', error);
      throw error;
    }
  }

  // Get saved searches
  async getSavedSearches(): Promise<SavedSearch[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.SEARCH.SAVED);
      return response.data;
    } catch (error) {
      console.error('Error getting saved searches:', error);
      throw error;
    }
  }

  // Delete saved search
  async deleteSavedSearch(searchId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.SEARCH.SAVED}/${searchId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting saved search:', error);
      throw error;
    }
  }

  // Get search analytics (admin only)
  async getSearchAnalytics(days?: number): Promise<SearchAnalytics> {
    try {
      const params = new URLSearchParams();
      if (days) params.append('days', days.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.SEARCH.ANALYTICS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting search analytics:', error);
      throw error;
    }
  }

  // Advanced search with multiple filters
  async advancedSearch(filters: SearchFilters): Promise<DonationSearchResult> {
    try {
      const params = new URLSearchParams();
      
      // Add all filters to params
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            value.forEach(item => params.append(key, item.toString()));
          } else {
            params.append(key, value.toString());
          }
        }
      });

      const response = await axiosInstance.get(`${API_ENDPOINTS.SEARCH.DONATIONS}/advanced?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error performing advanced search:', error);
      throw error;
    }
  }

  // Search by location
  async searchByLocation(latitude: number, longitude: number, radius: number = 10): Promise<DonationSearchResult> {
    try {
      const params = new URLSearchParams();
      params.append('latitude', latitude.toString());
      params.append('longitude', longitude.toString());
      params.append('radius', radius.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.SEARCH.DONATIONS}/location?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error searching by location:', error);
      throw error;
    }
  }

  // Search by category
  async searchByCategory(category: string): Promise<DonationSearchResult> {
    try {
      const params = new URLSearchParams();
      params.append('category', category);

      const response = await axiosInstance.get(`${API_ENDPOINTS.SEARCH.DONATIONS}/category?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error searching by category:', error);
      throw error;
    }
  }

  // Search by urgency
  async searchByUrgency(urgency: string): Promise<DonationSearchResult> {
    try {
      const params = new URLSearchParams();
      params.append('urgency', urgency);

      const response = await axiosInstance.get(`${API_ENDPOINTS.SEARCH.DONATIONS}/urgency?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error searching by urgency:', error);
      throw error;
    }
  }
}

export const searchService = new SearchService();
export default searchService; 