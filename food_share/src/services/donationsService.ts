import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';
import { ParamBuilder } from '../utils/paramBuilder';
import {
  Donation,
  CreateDonationData,
  UpdateDonationData,
  DonationFilters,
  DonationStats,
  DonationTrends,
  DonationMatchingPreferences,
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
      
      console.log('Donations fetched successfully:', response.data.donations?.length || 0);
      return response.data;
    } catch (error: any) {
      console.error('Error getting donations:', error);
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
      console.error('Error creating donation:', error);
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
      console.error('Error getting donation by ID:', error);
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
      console.error('Error updating donation:', error);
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
      console.error('Error deleting donation:', error);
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
      console.log('Fetching nearby donations with filters:', filters);
      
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
      
      console.log('Nearby donations fetched successfully:', response.data.donations?.length || 0);
      return response.data;
    } catch (error: any) {
      console.error('Error getting nearby donations:', error);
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
      console.log('Fetching user donations with filters:', filters);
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
      
      console.log('User donations fetched successfully:', response.data.donations.length);
      return response.data;
    } catch (error: any) {
      console.error('Error getting user donations:', error);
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
      console.error('Error getting donation stats:', error);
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
      console.error('Error searching donations:', error);
      throw error;
    }
  }

  /**
   * Get smart matches for user
   */
  async getSmartMatches(userType: string, preferences: Partial<DonationMatchingPreferences> = {}): Promise<{
    donations: Donation[];
    score: number;
  }[]> {
    try {
      console.log('Fetching smart matches for user type:', userType);
      const response = await axiosInstance.get<{
        donations: Donation[];
        score: number;
      }[]>(`${API_ENDPOINTS.MATCHING.SUGGESTIONS}`, {
        params: {
          userType,
          ...preferences,
        },
      });
      console.log('Smart matches fetched successfully:', response.data.length);
      return response.data;
    } catch (error: any) {
      console.error('Error getting smart matches:', error);
      throw error;
    }
  }

  /**
   * Upload donation images
   */
  async uploadDonationImages(donationId: string, images: string[]): Promise<{ images: string[] }> {
    try {
      console.log('Uploading donation images for donation:', donationId);
      const response = await axiosInstance.post<{ images: string[] }>(`${API_ENDPOINTS.DONATIONS.UPLOAD_IMAGES}`, {
        images,
      });
      console.log('Donation images uploaded successfully');
      return response.data;
    } catch (error: any) {
      console.error('Error uploading donation images:', error);
      throw error;
    }
  }

  /**
   * Get donation trends
   */
  async getDonationTrends(timeRange: string = '30d'): Promise<DonationTrends> {
    try {
      console.log('Fetching donation trends for time range:', timeRange);
      const response = await axiosInstance.get<DonationTrends>(
        `${API_ENDPOINTS.ANALYTICS.OVERVIEW}?timeRange=${timeRange}`
      );
      console.log('Donation trends fetched successfully');
      return response.data;
    } catch (error: any) {
      console.error('Error getting donation trends:', error);
      throw error;
    }
  }

  /**
   * Create a new donation
   */
  async createDonation(donationData: CreateDonationData): Promise<Donation> {
    try {
      console.log('Creating donation:', donationData);
      const response = await axiosInstance.post<Donation>(
        API_ENDPOINTS.DONATIONS.CREATE,
        donationData
      );
      console.log('Donation created successfully:', response.data.id);
      return response.data;
    } catch (error: any) {
      console.error('Error creating donation:', error);
      throw error;
    }
  }

  /**
   * Update an existing donation
   */
  async updateDonation(id: string, donationData: UpdateDonationData): Promise<Donation> {
    try {
      console.log('Updating donation:', id, donationData);
      const response = await axiosInstance.put<Donation>(
        API_ENDPOINTS.DONATIONS.UPDATE(id),
        donationData
      );
      console.log('Donation updated successfully:', response.data.id);
      return response.data;
    } catch (error: any) {
      console.error('Error updating donation:', error);
      throw error;
    }
  }

  /**
   * Delete a donation
   */
  async deleteDonation(id: string): Promise<{ message: string }> {
    try {
      console.log('Deleting donation:', id);
      const response = await axiosInstance.delete<{ message: string }>(
        API_ENDPOINTS.DONATIONS.DELETE(id)
      );
      console.log('Donation deleted successfully');
      return response.data;
    } catch (error: any) {
      console.error('Error deleting donation:', error);
      throw error;
    }
  }
}

const donationsService = new DonationsService();
export default donationsService;
