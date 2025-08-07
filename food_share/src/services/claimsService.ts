import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { Claim, CreateClaimDto, UpdateClaimDto } from '../types/claims';

export interface ClaimsResponse {
  claims: Claim[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ClaimResponse {
  claim: Claim;
}

export interface ClaimStats {
  totalClaims: number;
  pendingClaims: number;
  confirmedClaims: number;
  completedClaims: number;
  cancelledClaims: number;
  successRate: number;
  averageResponseTime: number;
  totalValue: number;
}

class ClaimsService {
  /**
   * Create a new claim
   */
  async createClaim(claimData: CreateClaimDto): Promise<ClaimResponse> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.CLAIMS.CREATE, claimData);
      return response.data;
    } catch (error) {
      console.error('Error creating claim:', error);
      throw error;
    }
  }

  /**
   * Get user claims
   */
  async getUserClaims(
    role: 'claimant' | 'donor',
    filters: {
      page?: number;
      limit?: number;
      status?: string;
    } = {}
  ): Promise<ClaimsResponse> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.CLAIMS.LIST, {
        params: {
          role,
          ...filters,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching user claims:', error);
      throw error;
    }
  }

  /**
   * Get claim by ID
   */
  async getClaimById(id: string): Promise<ClaimResponse> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.CLAIMS.DETAILS(id));
      return response.data;
    } catch (error) {
      console.error('Error fetching claim:', error);
      throw error;
    }
  }

  /**
   * Confirm a claim (donor action)
   */
  async confirmClaim(
    claimId: string,
    updateData: {
      confirmedQuantity?: number;
      scheduledPickupTime?: string;
      notes?: string;
    }
  ): Promise<ClaimResponse> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.CLAIMS.CONFIRM(claimId), updateData);
      return response.data;
    } catch (error) {
      console.error('Error confirming claim:', error);
      throw error;
    }
  }

  /**
   * Cancel a claim
   */
  async cancelClaim(claimId: string, reason: string): Promise<ClaimResponse> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.CLAIMS.CANCEL(claimId), { reason });
      return response.data;
    } catch (error) {
      console.error('Error cancelling claim:', error);
      throw error;
    }
  }

  /**
   * Complete a claim
   */
  async completeClaim(claimId: string): Promise<ClaimResponse> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.CLAIMS.COMPLETE(claimId));
      return response.data;
    } catch (error) {
      console.error('Error completing claim:', error);
      throw error;
    }
  }

  /**
   * Get claim statistics
   */
  async getClaimStats(): Promise<ClaimStats> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.CLAIMS.STATS);
      return response.data;
    } catch (error) {
      console.error('Error fetching claim stats:', error);
      throw error;
    }
  }

  /**
   * Get claim timeline
   */
  async getClaimTimeline(claimId: string): Promise<any[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.CLAIMS.TIMELINE(claimId));
      return response.data;
    } catch (error) {
      console.error('Error fetching claim timeline:', error);
      throw error;
    }
  }

  /**
   * Get claim trends
   */
  async getClaimTrends(timeRange: string = '30d'): Promise<any> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.CLAIMS.TRENDS, {
        params: { timeRange },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching claim trends:', error);
      throw error;
    }
  }
}

export default new ClaimsService(); 