import axiosInstance, { API_ENDPOINTS } from './axiosInstance';

// Types
export interface Claim {
  id: string;
  donationId: string;
  userId: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  message?: string;
  pickupDate?: string;
  pickupTime?: string;
  pickupLocation?: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    latitude?: number;
    longitude?: number;
  };
  user: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
    rating?: number;
  };
  donation: {
    id: string;
    title: string;
    description: string;
    category: string;
    subcategory: string;
    quantity: number;
    unit: string;
    donor: {
      id: string;
      firstName: string;
      lastName: string;
      displayName?: string;
      avatar?: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export interface ClaimsResponse {
  claims: Claim[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ClaimFilters {
  status?: string;
  donationId?: string;
  userId?: string;
  page?: number;
  limit?: number;
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface CreateClaimData {
  donationId: string;
  message?: string;
  pickupDate?: string;
  pickupTime?: string;
  pickupLocation?: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    latitude?: number;
    longitude?: number;
  };
}

export interface UpdateClaimData {
  message?: string;
  pickupDate?: string;
  pickupTime?: string;
  pickupLocation?: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    latitude?: number;
    longitude?: number;
  };
}

export interface ClaimStats {
  totalClaims: number;
  pendingClaims: number;
  confirmedClaims: number;
  completedClaims: number;
  cancelledClaims: number;
  averageProcessingTime: number;
  monthlyStats: {
    claims: number;
    completed: number;
    cancelled: number;
  }[];
}

export interface ClaimTimeline {
  id: string;
  claimId: string;
  action: string;
  description: string;
  performedBy: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
  };
  metadata?: any;
  createdAt: string;
}

// Claims Service Class
class ClaimsService {
  /**
   * Get all claims with filters
   */
  async getClaims(filters: ClaimFilters = {}): Promise<ClaimsResponse> {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.donationId) params.append('donationId', filters.donationId);
      if (filters.userId) params.append('userId', filters.userId);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.dateRange) {
        params.append('startDate', filters.dateRange.start);
        params.append('endDate', filters.dateRange.end);
      }

      const response = await axiosInstance.get<ClaimsResponse>(
        `${API_ENDPOINTS.CLAIMS.LIST}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching claims:', error);
      throw error;
    }
  }

  /**
   * Get claim by ID
   */
  async getClaimById(id: string): Promise<Claim> {
    try {
      const response = await axiosInstance.get<Claim>(
        API_ENDPOINTS.CLAIMS.DETAILS(id)
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching claim:', error);
      throw error;
    }
  }

  /**
   * Create a new claim
   */
  async createClaim(claimData: CreateClaimData): Promise<Claim> {
    try {
      const response = await axiosInstance.post<Claim>(
        API_ENDPOINTS.CLAIMS.CREATE,
        claimData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error creating claim:', error);
      throw error;
    }
  }

  /**
   * Confirm a claim (donor action)
   */
  async confirmClaim(id: string): Promise<Claim> {
    try {
      const response = await axiosInstance.post<Claim>(
        API_ENDPOINTS.CLAIMS.CONFIRM(id)
      );
      return response.data;
    } catch (error: any) {
      console.error('Error confirming claim:', error);
      throw error;
    }
  }

  /**
   * Cancel a claim
   */
  async cancelClaim(id: string, reason?: string): Promise<Claim> {
    try {
      const response = await axiosInstance.post<Claim>(
        API_ENDPOINTS.CLAIMS.CANCEL(id),
        { reason }
      );
      return response.data;
    } catch (error: any) {
      console.error('Error cancelling claim:', error);
      throw error;
    }
  }

  /**
   * Complete a claim
   */
  async completeClaim(id: string): Promise<Claim> {
    try {
      const response = await axiosInstance.post<Claim>(
        API_ENDPOINTS.CLAIMS.COMPLETE(id)
      );
      return response.data;
    } catch (error: any) {
      console.error('Error completing claim:', error);
      throw error;
    }
  }

  /**
   * Get claim timeline
   */
  async getClaimTimeline(id: string): Promise<ClaimTimeline[]> {
    try {
      const response = await axiosInstance.get<ClaimTimeline[]>(
        API_ENDPOINTS.CLAIMS.TIMELINE(id)
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching claim timeline:', error);
      throw error;
    }
  }

  /**
   * Get claim statistics
   */
  async getClaimStats(): Promise<ClaimStats> {
    try {
      const response = await axiosInstance.get<ClaimStats>(
        API_ENDPOINTS.CLAIMS.STATS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching claim stats:', error);
      throw error;
    }
  }

  /**
   * Get claim trends
   */
  async getClaimTrends(timeRange: string = '30d'): Promise<any> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.CLAIMS.TRENDS}?timeRange=${timeRange}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching claim trends:', error);
      throw error;
    }
  }

  /**
   * Get user's claims
   */
  async getMyClaims(filters: {
    page?: number;
    limit?: number;
    status?: string;
  } = {}): Promise<ClaimsResponse> {
    try {
      const params = new URLSearchParams();
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.status) params.append('status', filters.status);

      const response = await axiosInstance.get<ClaimsResponse>(
        `${API_ENDPOINTS.USERS.CLAIMS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching my claims:', error);
      throw error;
    }
  }

  /**
   * Search claims
   */
  async searchClaims(query: string, filters: ClaimFilters = {}): Promise<ClaimsResponse> {
    try {
      const params = new URLSearchParams();
      params.append('q', query);
      
      if (filters.status) params.append('status', filters.status);
      if (filters.donationId) params.append('donationId', filters.donationId);
      if (filters.userId) params.append('userId', filters.userId);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get<ClaimsResponse>(
        `${API_ENDPOINTS.SEARCH.CLAIMS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error searching claims:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const claimsService = new ClaimsService();
export default claimsService; 