import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';
import { ParamBuilder } from '../utils/paramBuilder';
import {
  Claim,
  CreateClaimDto,
  UpdateClaimDto,
  ClaimFilters,
  ClaimStats,
  ClaimTimeline,
} from '../types/claims';

class ClaimsService {
  // Get all claims with filters
  async getClaims(filters?: ClaimFilters): Promise<{
    claims: Claim[];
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
        claims: Claim[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>(`${API_ENDPOINTS.CLAIMS.LIST}?${params.toString()}`);
      
      return response.data;
    } catch (error: any) {
      console.error('Error getting claims:', error);
      throw error;
    }
  }

  // Create a new claim
  async createClaim(claimData: CreateClaimDto): Promise<Claim> {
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

  // Get claim by ID
  async getClaimById(id: string): Promise<Claim> {
    try {
      const response = await axiosInstance.get<Claim>(
        API_ENDPOINTS.CLAIMS.GET_BY_ID(id)
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting claim by ID:', error);
      throw error;
    }
  }

  // Update claim
  async updateClaim(id: string, updateData: UpdateClaimDto): Promise<Claim> {
    try {
      const response = await axiosInstance.put<Claim>(
        API_ENDPOINTS.CLAIMS.UPDATE(id),
        updateData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error updating claim:', error);
      throw error;
    }
  }

  // Confirm claim (donor action)
  async confirmClaim(id: string, confirmData: UpdateClaimDto): Promise<Claim> {
    try {
      const response = await axiosInstance.put<Claim>(
        API_ENDPOINTS.CLAIMS.CONFIRM(id),
        confirmData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error confirming claim:', error);
      throw error;
    }
  }

  // Cancel claim
  async cancelClaim(id: string, reason: string): Promise<Claim> {
    try {
      const response = await axiosInstance.put<Claim>(
        API_ENDPOINTS.CLAIMS.CANCEL(id),
        { reason }
      );
      return response.data;
    } catch (error: any) {
      console.error('Error canceling claim:', error);
      throw error;
    }
  }

  // Complete claim
  async completeClaim(id: string): Promise<Claim> {
    try {
      const response = await axiosInstance.put<Claim>(
        API_ENDPOINTS.CLAIMS.COMPLETE(id)
      );
      return response.data;
    } catch (error: any) {
      console.error('Error completing claim:', error);
      throw error;
    }
  }

  // Get claim timeline
  async getClaimTimeline(id: string): Promise<ClaimTimeline[]> {
    try {
      const response = await axiosInstance.get<ClaimTimeline[]>(
        API_ENDPOINTS.CLAIMS.TIMELINE(id)
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting claim timeline:', error);
      throw error;
    }
  }

  // Get claim statistics
  async getClaimStats(): Promise<ClaimStats> {
    try {
      const response = await axiosInstance.get<ClaimStats>(
        API_ENDPOINTS.CLAIMS.STATS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting claim stats:', error);
      throw error;
    }
  }

  // Search claims
  async searchClaims(query: string, filters?: ClaimFilters): Promise<{
    claims: Claim[];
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
        claims: Claim[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>(`${API_ENDPOINTS.CLAIMS.SEARCH}?${params.toString()}`);
      
      return response.data;
    } catch (error: any) {
      console.error('Error searching claims:', error);
      throw error;
    }
  }
}

const claimsService = new ClaimsService();
export default claimsService;
