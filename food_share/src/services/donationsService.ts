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
} from '../types/donations';

class DonationsService {
  // Get all donations with filters
  async getDonations(filters?: DonationFilters): Promise<{
    donations: Donation[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    try {
      const params = ParamBuilder.buildSimpleParams(filters || {});
      const response = await axiosInstance.get<{
        donations: Donation[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>(`${API_ENDPOINTS.DONATIONS.LIST}?${params.toString()}`);
      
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

  // Get nearby donations
  async getNearbyDonations(
    latitude: number,
    longitude: number,
    radius: number = 10,
    filters?: DonationFilters
  ): Promise<{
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
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        radius: radius.toString(),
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
      }>(`${API_ENDPOINTS.DONATIONS.NEARBY}?${params.toString()}`);
      
      return response.data;
    } catch (error: any) {
      console.error('Error getting nearby donations:', error);
      throw error;
    }
  }

  // Get user's donations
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
    try {
      const params = ParamBuilder.buildSimpleParams(filters || {});
      const response = await axiosInstance.get<{
        donations: Donation[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>(`${API_ENDPOINTS.DONATIONS.MY_DONATIONS}?${params.toString()}`);
      
      return response.data;
    } catch (error: any) {
      console.error('Error getting my donations:', error);
      throw error;
    }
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

  // Get smart matches
  async getSmartMatches(preferences?: any): Promise<{
    donations: Donation[];
    score: number;
  }[]> {
    try {
      const response = await axiosInstance.get<{
        donations: Donation[];
        score: number;
      }[]>(`${API_ENDPOINTS.DONATIONS.SMART_MATCHES}`, {
        params: preferences,
      });
      return response.data;
    } catch (error: any) {
      console.error('Error getting smart matches:', error);
      throw error;
    }
  }

  // Upload donation images
  async uploadImages(donationId: string, images: File[]): Promise<{
    images: string[];
    message: string;
  }> {
    try {
      const formData = new FormData();
      images.forEach((image, index) => {
        formData.append('images', image);
      });

      const response = await axiosInstance.post<{
        images: string[];
        message: string;
      }>(`${API_ENDPOINTS.DONATIONS.UPLOAD_IMAGES}/${donationId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      console.error('Error uploading donation images:', error);
      throw error;
    }
  }

  // Get donation trends
  async getDonationTrends(timeframe: string = '7d'): Promise<DonationTrends> {
    try {
      const response = await axiosInstance.get<DonationTrends>(
        `${API_ENDPOINTS.DONATIONS.TRENDS}?timeframe=${timeframe}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting donation trends:', error);
      throw error;
    }
  }
}

const donationsService = new DonationsService();
export default donationsService;
