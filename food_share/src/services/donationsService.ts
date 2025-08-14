import axiosInstance, { API_ENDPOINTS } from './axiosInstance';

// Types
export interface Donation {
  id: string;
  title: string;
  description: string;
  category: string;
  quantity: number;
  unit: string;
  expiryDate: string;
  pickupDate: string;
  pickupTime: string;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    latitude?: number;
    longitude?: number;
  };
  donorId: string;
  donor: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
    rating?: number;
  };
  status: 'available' | 'claimed' | 'completed' | 'expired' | 'cancelled';
  images?: string[];
  dietaryInfo?: {
    isVegetarian: boolean;
    isVegan: boolean;
    isGlutenFree: boolean;
    allergens?: string[];
  };
  specialInstructions?: string;
  createdAt: string;
  updatedAt: string;
  claims?: DonationClaim[];
}

export interface DonationClaim {
  id: string;
  userId: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
  };
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  message?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DonationResponse {
  donation: Donation;
  message?: string;
}

export interface DonationsResponse {
  donations: Donation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DonationFilters {
  category?: string;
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
}

export interface DonationStats {
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
  totalClaims: number;
  averageRating: number;
  totalImpact: number;
  monthlyStats: {
    donations: number;
    claims: number;
    impact: number;
  }[];
}

export interface CreateDonationData {
  title: string;
  description: string;
  category: string;
  quantity: number;
  unit: string;
  expiryDate: string;
  pickupDate: string;
  pickupTime: string;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    latitude?: number;
    longitude?: number;
  };
  images?: string[];
  dietaryInfo?: {
    isVegetarian: boolean;
    isVegan: boolean;
    isGlutenFree: boolean;
    allergens?: string[];
  };
  specialInstructions?: string;
}

export interface UpdateDonationData extends Partial<CreateDonationData> {
  status?: 'available' | 'claimed' | 'completed' | 'expired' | 'cancelled';
}

export interface SmartMatchPreferences {
  categories?: string[];
  maxDistance?: number;
  dietaryPreferences?: {
    isVegetarian?: boolean;
    isVegan?: boolean;
    isGlutenFree?: boolean;
    allergens?: string[];
  };
  pickupTime?: {
    start: string;
    end: string;
  };
  maxQuantity?: number;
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
  async getSmartMatches(userType: string, preferences: SmartMatchPreferences = {}): Promise<DonationsResponse> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.DONATIONS.SMART_MATCHES, {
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
      const response = await axiosInstance.post(API_ENDPOINTS.DONATIONS.UPLOAD_IMAGES(donationId), {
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
  async getDonationTrends(timeRange: string = '30d'): Promise<any> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.DONATIONS.TRENDS, {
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