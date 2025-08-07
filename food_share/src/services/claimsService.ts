import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { 
  Claim, 
  CreateClaimDto, 
  UpdateClaimDto, 
  ClaimFilters, 
  ClaimStats,
  ClaimAction 
} from '../types';

class ClaimsService {
  // Get user claims
  async getUserClaims(filters?: ClaimFilters): Promise<Claim[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.type) params.append('type', filters.type);
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.CLAIMS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user claims:', error);
      throw error;
    }
  }

  // Get claim by ID
  async getClaimById(id: string): Promise<Claim> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.CLAIMS}/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching claim:', error);
      throw error;
    }
  }

  // Create new claim
  async createClaim(claimData: CreateClaimDto): Promise<Claim> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.CLAIMS.CREATE, claimData);
      return response.data;
    } catch (error) {
      console.error('Error creating claim:', error);
      throw error;
    }
  }

  // Update claim
  async updateClaim(id: string, updateData: UpdateClaimDto): Promise<Claim> {
    try {
      const response = await axiosInstance.put(`${API_ENDPOINTS.CLAIMS}/${id}`, updateData);
      return response.data;
    } catch (error) {
      console.error('Error updating claim:', error);
      throw error;
    }
  }

  // Confirm claim (donor action)
  async confirmClaim(id: string, updateData: UpdateClaimDto): Promise<Claim> {
    try {
      const response = await axiosInstance.put(`${API_ENDPOINTS.CLAIMS}/${id}/confirm`, updateData);
      return response.data;
    } catch (error) {
      console.error('Error confirming claim:', error);
      throw error;
    }
  }

  // Cancel claim
  async cancelClaim(id: string, reason: string): Promise<Claim> {
    try {
      const response = await axiosInstance.put(`${API_ENDPOINTS.CLAIMS}/${id}/cancel`, { reason });
      return response.data;
    } catch (error) {
      console.error('Error cancelling claim:', error);
      throw error;
    }
  }

  // Complete claim
  async completeClaim(id: string): Promise<Claim> {
    try {
      const response = await axiosInstance.put(`${API_ENDPOINTS.CLAIMS}/${id}/complete`);
      return response.data;
    } catch (error) {
      console.error('Error completing claim:', error);
      throw error;
    }
  }

  // Get claim statistics
  async getClaimStats(): Promise<ClaimStats> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.CLAIMS}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching claim stats:', error);
      throw error;
    }
  }

  // Get claim actions/history
  async getClaimActions(id: string): Promise<ClaimAction[]> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.CLAIMS}/${id}/actions`);
      return response.data;
    } catch (error) {
      console.error('Error fetching claim actions:', error);
      throw error;
    }
  }

  // Search claims
  async searchClaims(query: string, filters?: ClaimFilters): Promise<Claim[]> {
    try {
      const params = new URLSearchParams();
      params.append('query', query);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.type) params.append('type', filters.type);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.CLAIMS}/search?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error searching claims:', error);
      throw error;
    }
  }
}

export const claimsService = new ClaimsService();
export default claimsService; 