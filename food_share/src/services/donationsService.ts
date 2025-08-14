import axiosInstance, { API_ENDPOINTS } from './axiosInstance';

// Types
export interface Donation {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory: string;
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
  status: 'ACTIVE' | 'CLAIMED' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';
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
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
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
  search?: string;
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
  subcategory: string;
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
  status?: 'ACTIVE' | 'CLAIMED' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';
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
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.subcategory) params.append('subcategory', filters.subcategory);
      if (filters.status) params.append('status', filters.status);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.search) params.append('search', filters.search);
      if (filters.location) {
        params.append('latitude', filters.location.latitude.toString());
        params.append('longitude', filters.location.longitude.toString());
        params.append('radius', filters.location.radius.toString());
      }
      if (filters.dateRange) {
        params.append('startDate', filters.dateRange.start);
        params.append('endDate', filters.dateRange.end);
      }

      const response = await axiosInstance.get<DonationsResponse>(
        `${API_ENDPOINTS.DONATIONS.LIST}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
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
      const params = new URLSearchParams();
      params.append('latitude', latitude.toString());
      params.append('longitude', longitude.toString());
      params.append('radius', radius.toString());
      
      if (filters.category) params.append('category', filters.category);
      if (filters.subcategory) params.append('subcategory', filters.subcategory);
      if (filters.status) params.append('status', filters.status);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get<DonationsResponse>(
        `${API_ENDPOINTS.DONATIONS.NEARBY}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching nearby donations:', error);
      throw error;
    }
  }

  /**
   * Get donation by ID
   */
  async getDonationById(id: string): Promise<Donation> {
    try {
      const response = await axiosInstance.get<Donation>(
        API_ENDPOINTS.DONATIONS.DETAILS(id)
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching donation:', error);
      throw error;
    }
  }

  /**
   * Create a new donation
   */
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

  /**
   * Update a donation
   */
  async updateDonation(id: string, donationData: UpdateDonationData): Promise<Donation> {
    try {
      const response = await axiosInstance.put<Donation>(
        API_ENDPOINTS.DONATIONS.UPDATE(id),
        donationData
      );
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
      const response = await axiosInstance.delete<{ message: string }>(
        API_ENDPOINTS.DONATIONS.DELETE(id)
      );
      return response.data;
    } catch (error: any) {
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
      const params = new URLSearchParams();
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.status) params.append('status', filters.status);

      const response = await axiosInstance.get<DonationsResponse>(
        `${API_ENDPOINTS.DONATIONS.MY_DONATIONS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching my donations:', error);
      throw error;
    }
  }

  /**
   * Get donation statistics
   */
  async getDonationStats(): Promise<DonationStats> {
    try {
      const response = await axiosInstance.get<DonationStats>(
        API_ENDPOINTS.USERS.DONATIONS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching donation stats:', error);
      throw error;
    }
  }

  /**
   * Search donations
   */
  async searchDonations(query: string, filters: DonationFilters = {}): Promise<DonationsResponse> {
    try {
      const params = new URLSearchParams();
      params.append('q', query);
      
      if (filters.category) params.append('category', filters.category);
      if (filters.subcategory) params.append('subcategory', filters.subcategory);
      if (filters.status) params.append('status', filters.status);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get<DonationsResponse>(
        `${API_ENDPOINTS.SEARCH.DONATIONS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error searching donations:', error);
      throw error;
    }
  }

  /**
   * Get smart matches for user
   */
  async getSmartMatches(preferences: SmartMatchPreferences = {}): Promise<DonationsResponse> {
    try {
      const response = await axiosInstance.post<DonationsResponse>(
        API_ENDPOINTS.DONATIONS.SMART_MATCHES,
        preferences
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching smart matches:', error);
      throw error;
    }
  }

  /**
   * Upload donation images
   */
  async uploadDonationImages(donationId: string, images: string[]): Promise<{ images: string[] }> {
    try {
      const response = await axiosInstance.post<{ images: string[] }>(
        API_ENDPOINTS.DONATIONS.UPLOAD_IMAGES(donationId),
        { images }
      );
      return response.data;
    } catch (error: any) {
      console.error('Error uploading donation images:', error);
      throw error;
    }
  }

  /**
   * Get donation trends
   */
  async getDonationTrends(timeRange: string = '30d'): Promise<any> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.DONATIONS.TRENDS}?timeRange=${timeRange}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching donation trends:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const donationsService = new DonationsService();
export default donationsService; 