import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import {
  Donation,
  DonationFilters,
  CreateDonationData,
  UpdateDonationData,
  DonationMatchingPreferences,
  DonationTrends,
  DonationsResponse,
  DonationResponse,
  DonationStats,
} from '../types/donations';
import { buildQueryParams, appendArrayParams, QueryParamMapping } from '../lib/queryParams';

class DonationsService {
  /**
   * Build query parameters from filters object
   */
  private buildQueryParams(filters: DonationFilters): URLSearchParams {
    // Define parameter mappings for cleaner code
    const paramMappings: QueryParamMapping[] = [
      // Pagination
      { key: 'cursor', value: filters.cursor },
      { key: 'limit', value: filters.limit },
      { key: 'page', value: filters.page },
      
      // Basic filters
      { key: 'status', value: filters.status },
      { key: 'search', value: filters.search },
      { key: 'isFree', value: filters.isFree },
      { key: 'maxPrice', value: filters.maxPrice },
      { key: 'minPrice', value: filters.minPrice },
      
      // Location filters
      { key: 'latitude', value: filters.latitude },
      { key: 'longitude', value: filters.longitude },
      { key: 'radius', value: filters.radius },
      
      // Advanced filters
      { key: 'expiryStatus', value: filters.expiryStatus },
      { key: 'expiryHours', value: filters.expiryHours },
      { key: 'excludeClaimed', value: filters.excludeClaimed },
      
      // Sorting
      { key: 'sortBy', value: filters.sortBy },
      { key: 'sortOrder', value: filters.sortOrder },
    ];

    const params = buildQueryParams(paramMappings);

    // Handle array parameters
    appendArrayParams(params, 'category', filters.category);
    appendArrayParams(params, 'urgency', filters.urgency);
    appendArrayParams(params, 'targetRecipients', filters.targetRecipients);
    appendArrayParams(params, 'dietaryInfo', filters.dietaryInfo);
    appendArrayParams(params, 'excludeAllergens', filters.excludeAllergens);

    return params;
  }


  /**
   * Get all donations with filters and cursor-based pagination
   */
  async getDonations(filters: DonationFilters = {}): Promise<DonationsResponse> {
    try {
      console.log('Fetching donations with filters:', filters);
      
      const params = this.buildQueryParams(filters);
      const response = await axiosInstance.get(`${API_ENDPOINTS.DONATIONS.LIST}?${params.toString()}`);
      
      let donations = response.data.donations || [];
      
      // Client-side filtering for excludeClaimed as fallback
      if (filters.excludeClaimed && donations.length > 0) {
        // Get current user from auth state or token
        const token = localStorage.getItem('token');
        if (token) {
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const currentUserId = payload.userId || payload.sub;
            
            if (currentUserId) {
              donations = donations.filter((donation: Donation) => {
                // Check if current user has any active claims on this donation
                const hasActiveClaim = donation.claims?.some((claim: any) => 
                  claim.claimantId === currentUserId && 
                  ['PENDING', 'CONFIRMED', 'SCHEDULED'].includes(claim.status)
                );
                return !hasActiveClaim;
              });
            }
          } catch (error) {
            console.warn('Could not parse user ID from token for client-side filtering');
          }
        }
      }
      
      console.log('Donations fetched successfully:', donations.length);
      return {
        ...response.data,
        donations
      };
    } catch (error) {
      console.error('Error fetching donations:', error);
      throw error;
    }
  }

  /**
   * Get user's donations
   */
  async getUserDonations(filters: DonationFilters = {}): Promise<DonationsResponse> {
    try {
      const params = this.buildQueryParams(filters);
      const response = await axiosInstance.get(`${API_ENDPOINTS.DONATIONS.MY_DONATIONS}?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user donations:', error);
      throw error;
    }
  }

  /**
   * Get nearby donations
   */
  async getNearbyDonations(
    latitude: number,
    longitude: number,
    radius: number = 10,
    filters: DonationFilters = {}
  ): Promise<DonationsResponse> {
    try {
      const params = this.buildQueryParams({
        ...filters,
        latitude,
        longitude,
        radius,
      });
      const response = await axiosInstance.get(`${API_ENDPOINTS.DONATIONS.NEARBY}?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching nearby donations:', error);
      throw error;
    }
  }

  /**
   * Get donation by ID
   */
  async getDonationById(id: string): Promise<DonationResponse> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.DONATIONS.GET_BY_ID(id));
      return response.data;
    } catch (error) {
      console.error('Error fetching donation:', error);
      throw error;
    }
  }

  /**
   * Create a new donation
   */
  async createDonation(donationData: CreateDonationData): Promise<DonationResponse> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.DONATIONS.CREATE, donationData);
      return response.data;
    } catch (error) {
      console.error('Error creating donation:', error);
      throw error;
    }
  }

  /**
   * Update a donation
   */
  async updateDonation(id: string, donationData: UpdateDonationData): Promise<DonationResponse> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.DONATIONS.UPDATE(id), donationData);
      return response.data;
    } catch (error) {
      console.error('Error updating donation:', error);
      throw error;
    }
  }

  /**
   * Delete a donation
   */
  async deleteDonation(id: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(API_ENDPOINTS.DONATIONS.DELETE(id));
      return response.data;
    } catch (error) {
      console.error('Error deleting donation:', error);
      throw error;
    }
  }

  /**
   * Get user's donations (alias for getUserDonations for backward compatibility)
   */
  async getMyDonations(filters: DonationFilters = {}): Promise<DonationsResponse> {
    return this.getUserDonations(filters);
  }

  /**
   * Get donation statistics
   */
  async getDonationStats(): Promise<DonationStats> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.USERS.DONATIONS);
      return response.data;
    } catch (error) {
      console.error('Error fetching donation stats:', error);
      throw error;
    }
  }

  /**
   * Search donations
   */
  async searchDonations(query: string, filters: DonationFilters = {}): Promise<DonationsResponse> {
    try {
      const params = this.buildQueryParams({
        ...filters,
        search: query, // Override search with the query parameter
      });
      const response = await axiosInstance.get(`${API_ENDPOINTS.SEARCH.DONATIONS}?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error searching donations:', error);
      throw error;
    }
  }

  /**
   * Get smart matches for user
   */
  async getSmartMatches(userType: string, preferences: Partial<DonationMatchingPreferences> = {}): Promise<DonationsResponse> {
    try {
      // Convert preferences to query params
      const params = new URLSearchParams();
      params.append('userType', userType);
      
      Object.entries(preferences).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const response = await axiosInstance.get(`${API_ENDPOINTS.MATCHING.SUGGESTIONS}?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching smart matches:', error);
      throw error;
    }
  }

  /**
   * Upload donation images
   */
  async uploadDonationImages(donationId: string, images: string[]): Promise<{ images: string[] }> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.DONATIONS.UPLOAD_IMAGES, {
        images,
      });
      return response.data;
    } catch (error) {
      console.error('Error uploading donation images:', error);
      throw error;
    }
  }

  /**
   * Get donation trends
   */
  async getDonationTrends(timeRange: string = '30d'): Promise<DonationTrends> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.OVERVIEW, {
        params: { timeRange },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching donation trends:', error);
      throw error;
    }
  }
}

export default new DonationsService(); 