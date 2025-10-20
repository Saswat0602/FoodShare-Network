import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';
import { ParamBuilder } from '../utils/paramBuilder';
import { logger } from '../utils/logger';
import {
  Donation,
  CreateDonationData,
  UpdateDonationData,
  DonationFilters,
  DonationStats,
  DonationTrends,
} from '../types/donations';

class DonationsService {
  /**
   * Get all donations with filters
   */
  async getDonations(filters: DonationFilters = {}): Promise<{
    donations: Donation[];
    pagination: {
      // Cursor-based pagination
      cursor?: string;
      hasNextPage?: boolean;
      limit?: number;
      
      // Legacy pagination
      page?: number;
      total?: number;
      totalPages?: number;
    };
    filters?: DonationFilters;
  }> {
    try {
      logger.debug('Fetching donations:', { filters }, 'DonationsService');
      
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
      
      const response = await axiosInstance.get<{
        donations: Donation[];
        pagination: {
          cursor?: string;
          hasNextPage?: boolean;
          limit?: number;
          page?: number;
          total?: number;
          totalPages?: number;
        };
        filters?: DonationFilters;
      }>(`${API_ENDPOINTS.DONATIONS.LIST}?${params.toString()}`);
      
      logger.debug('Donations fetched successfully:', { count: response.data.donations?.length || 0 }, 'DonationsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error getting donations:', error, 'DonationsService');
      throw error;
    }
  }

  // Create a new donation
  async createDonation(donationData: CreateDonationData): Promise<Donation> {
    try {
      const response = await axiosInstance.post<Donation>(
        API_ENDPOINTS.DONATIONS.CREATE,
        donationData
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error creating donation:', error, 'DonationsService');
      throw error;
    }
  }

  // Get donation by ID
  async getDonationById(id: string): Promise<Donation> {
    try {
      const response = await axiosInstance.get<Donation>(
        API_ENDPOINTS.DONATIONS.GET_BY_ID(id)
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting donation by ID:', error, 'DonationsService');
      throw error;
    }
  }

  // Update donation
  async updateDonation(id: string, updateData: UpdateDonationData): Promise<Donation> {
    try {
      const response = await axiosInstance.put<Donation>(
        API_ENDPOINTS.DONATIONS.UPDATE(id),
        updateData
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error updating donation:', error, 'DonationsService');
      throw error;
    }
  }

  // Delete donation
  async deleteDonation(id: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete<{ message: string }>(
        API_ENDPOINTS.DONATIONS.DELETE(id)
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error deleting donation:', error, 'DonationsService');
      throw error;
    }
  }

  // Get nearby donations with enhanced filtering
  async getNearbyDonations(
    latitude: number,
    longitude: number,
    radius: number = 10,
    filters: DonationFilters = {}
  ): Promise<{
    donations: Donation[];
    pagination: {
      cursor?: string;
      hasNextPage?: boolean;
      limit?: number;
      page?: number;
      total?: number;
      totalPages?: number;
    };
    filters?: DonationFilters;
  }> {
    try {
      logger.debug('Fetching nearby donations:', { filters }, 'DonationsService');
      
      const params = new URLSearchParams({
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        radius: radius.toString(),
      });

      // Add all other filters
      if (filters.cursor) params.append('cursor', filters.cursor);
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      if (filters.isFree !== undefined) params.append('isFree', filters.isFree.toString());
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
      if (filters.minPrice) params.append('minPrice', filters.minPrice.toString());
      
      if (filters.category) {
        if (Array.isArray(filters.category)) {
          filters.category.forEach(cat => params.append('category', cat));
        } else {
          params.append('category', filters.category);
        }
      }
      
      if (filters.urgency) {
        if (Array.isArray(filters.urgency)) {
          filters.urgency.forEach(urg => params.append('urgency', urg));
        } else {
          params.append('urgency', filters.urgency);
        }
      }
      
      if (filters.expiryStatus) params.append('expiryStatus', filters.expiryStatus);
      if (filters.expiryHours) params.append('expiryHours', filters.expiryHours.toString());
      
      if (filters.targetRecipients?.length) {
        filters.targetRecipients.forEach(recipient => params.append('targetRecipients', recipient));
      }
      if (filters.dietaryInfo?.length) {
        filters.dietaryInfo.forEach(diet => params.append('dietaryInfo', diet));
      }
      if (filters.excludeAllergens?.length) {
        filters.excludeAllergens.forEach(allergen => params.append('excludeAllergens', allergen));
      }
      
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

      const response = await axiosInstance.get<{
        donations: Donation[];
        pagination: {
          cursor?: string;
          hasNextPage?: boolean;
          limit?: number;
          page?: number;
          total?: number;
          totalPages?: number;
        };
        filters?: DonationFilters;
      }>(`${API_ENDPOINTS.DONATIONS.NEARBY}?${params.toString()}`);
      
      logger.debug('Nearby donations fetched:', { count: response.data.donations?.length || 0 }, 'DonationsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error getting nearby donations:', error, 'DonationsService');
      throw error;
    }
  }

  /**
   * Get user's donations
   */
  async getUserDonations(filters: DonationFilters = {}): Promise<{
    donations: Donation[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    try {
      logger.debug('Fetching user donations:', { filters }, 'DonationsService');
      const params = ParamBuilder.buildSimpleParams(filters);
      const response = await axiosInstance.get<{
        donations: Donation[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>(`${API_ENDPOINTS.DONATIONS.MY_DONATIONS}?${params.toString()}`);
      
      logger.debug('User donations fetched:', { count: response.data.donations.length }, 'DonationsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error getting user donations:', error, 'DonationsService');
      throw error;
    }
  }

  /**
   * Get user's donations (alias for getUserDonations)
   */
  async getMyDonations(filters?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<{
    donations: Donation[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    return this.getUserDonations(filters);
  }

  // Get donation statistics
  async getDonationStats(): Promise<DonationStats> {
    try {
      const response = await axiosInstance.get<DonationStats>(
        API_ENDPOINTS.DONATIONS.STATS
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting donation stats:', error, 'DonationsService');
      throw error;
    }
  }

  // Search donations
  async searchDonations(query: string, filters?: DonationFilters): Promise<{
    donations: Donation[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    try {
      const params = new URLSearchParams({
        q: query,
        ...ParamBuilder.buildSimpleParams(filters || {}),
      });

      const response = await axiosInstance.get<{
        donations: Donation[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>(`${API_ENDPOINTS.DONATIONS.SEARCH}?${params.toString()}`);
      
      return response.data;
    } catch (error: any) {
      logger.error('Error searching donations:', error, 'DonationsService');
      throw error;
    }
  }

  /**
   * Get smart matches for user
   */
  async getSmartMatches(userType: string, preferences: Record<string, unknown> = {}): Promise<{
    donations: Donation[];
    score: number;
  }[]> {
    try {
      logger.debug('Fetching smart matches:', { userType }, 'DonationsService');
      const response = await axiosInstance.get<{
        donations: Donation[];
        score: number;
      }[]>(`${API_ENDPOINTS.MATCHING.SUGGESTIONS}`, {
        params: {
          userType,
          ...preferences,
        },
      });
      logger.debug('Smart matches fetched:', { count: response.data.length }, 'DonationsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error getting smart matches:', error, 'DonationsService');
      throw error;
    }
  }

  /**
   * Upload donation images
   */
  async uploadDonationImages(donationId: string, images: string[]): Promise<{ images: string[] }> {
    try {
      logger.debug('Uploading donation images:', { donationId, count: images.length }, 'DonationsService');
      const response = await axiosInstance.post<{ images: string[] }>(`${API_ENDPOINTS.DONATIONS.UPLOAD_IMAGES}`, {
        images,
      });
      logger.debug('Donation images uploaded', undefined, 'DonationsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error uploading donation images:', error, 'DonationsService');
      throw error;
    }
  }

  /**
   * Get donation trends
   */
  async getDonationTrends(timeRange: string = '30d'): Promise<DonationTrends> {
    try {
      logger.debug('Fetching donation trends:', { timeRange }, 'DonationsService');
      const response = await axiosInstance.get<DonationTrends>(
        `${API_ENDPOINTS.ANALYTICS.OVERVIEW}?timeRange=${timeRange}`
      );
      logger.debug('Donation trends fetched', undefined, 'DonationsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error getting donation trends:', error, 'DonationsService');
      throw error;
    }
  }

}

const donationsService = new DonationsService();
export default donationsService;
