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

class DonationsService {
  /**
   * Get all donations with filters and cursor-based pagination
   */
  async getDonations(filters: DonationFilters = {}): Promise<DonationsResponse> {
    try {
      console.log('Fetching donations with filters:', filters);
      
      // Build query parameters manually for better control
      const params = new URLSearchParams();
      
      // Cursor-based pagination
      if (filters.cursor) params.append('cursor', filters.cursor);
      if (filters.limit) params.append('limit', filters.limit.toString());
      
      // Legacy pagination
      if (filters.page) params.append('page', filters.page.toString());
      
      // Basic filters
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      if (filters.isFree !== undefined) params.append('isFree', filters.isFree.toString());
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
      if (filters.minPrice) params.append('minPrice', filters.minPrice.toString());
      
      // Category filter (support both single and array)
      if (filters.category) {
        if (Array.isArray(filters.category)) {
          filters.category.forEach(cat => params.append('category', cat));
        } else {
          params.append('category', filters.category);
        }
      }
      
      // Urgency filter (support both single and array)
      if (filters.urgency) {
        if (Array.isArray(filters.urgency)) {
          filters.urgency.forEach(urg => params.append('urgency', urg));
        } else {
          params.append('urgency', filters.urgency);
        }
      }
      
      // Location filters
      if (filters.latitude) params.append('latitude', filters.latitude.toString());
      if (filters.longitude) params.append('longitude', filters.longitude.toString());
      if (filters.radius) params.append('radius', filters.radius.toString());
      
      // Advanced filters
      if (filters.expiryStatus) params.append('expiryStatus', filters.expiryStatus);
      if (filters.expiryHours) params.append('expiryHours', filters.expiryHours.toString());
      
      // Array filters
      if (filters.targetRecipients?.length) {
        filters.targetRecipients.forEach(recipient => params.append('targetRecipients', recipient));
      }
      if (filters.dietaryInfo?.length) {
        filters.dietaryInfo.forEach(diet => params.append('dietaryInfo', diet));
      }
      if (filters.excludeAllergens?.length) {
        filters.excludeAllergens.forEach(allergen => params.append('excludeAllergens', allergen));
      }
      
      // Sorting
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
      
      const response = await axiosInstance.get(`${API_ENDPOINTS.DONATIONS.LIST}?${params.toString()}`);
      console.log('Donations fetched successfully:', response.data.donations?.length || 0);
      return response.data;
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
      const response = await axiosInstance.get(API_ENDPOINTS.DONATIONS.MY_DONATIONS, {
        params: filters,
      });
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
      const response = await axiosInstance.get(API_ENDPOINTS.DONATIONS.NEARBY, {
        params: {
          latitude,
          longitude,
          radius,
          ...filters,
        },
      });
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
   * Get user's donations
   */
  async getMyDonations(filters: {
    page?: number;
    limit?: number;
    status?: string;
  } = {}): Promise<DonationsResponse> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.DONATIONS.MY_DONATIONS, {
        params: filters,
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching my donations:', error);
      throw error;
    }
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
      const response = await axiosInstance.get(API_ENDPOINTS.SEARCH.DONATIONS, {
        params: {
          q: query,
          ...filters,
        },
      });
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
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.SUGGESTIONS, {
        params: {
          userType,
          ...preferences,
        },
      });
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