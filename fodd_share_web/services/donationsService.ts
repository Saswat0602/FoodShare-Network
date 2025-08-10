import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { Donation, DonationFilters, CreateDonationData, UpdateDonationData, DonationMatchingPreferences, DonationTrends } from '../types/donations';

export interface DonationsResponse {
  donations: Donation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DonationResponse {
  donation: Donation;
}

export interface DonationStats {
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
  totalClaims: number;
  averageRating: number;
  totalImpact: {
    peopleFed: number;
    carbonSaved: number;
    moneySaved: number;
  };
}

class DonationsService {
  /**
   * Get all donations with filters
   */
  async getDonations(filters: DonationFilters = {}): Promise<DonationsResponse> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.DONATIONS.LIST, {
        params: filters,
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching donations:', error);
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
      const response = await axiosInstance.get(API_ENDPOINTS.DONATIONS.DETAILS(id));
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
      const response = await axiosInstance.get(API_ENDPOINTS.MATCHING.SMART_MATCHES, {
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
      const response = await axiosInstance.post(API_ENDPOINTS.DONATIONS.UPLOAD_IMAGE(donationId), {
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
      const response = await axiosInstance.get(API_ENDPOINTS.ANALYTICS.DONATIONS, {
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