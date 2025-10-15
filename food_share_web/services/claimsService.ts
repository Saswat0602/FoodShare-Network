import { 
  Claim, 
  CreateClaimData, 
  UpdateClaimData, 
  ClaimFilters, 
  ClaimApiResponse, 
  ClaimsListResponse,
  ClaimAcceptanceData,
  ClaimRejectionData,
  ClaimManagementData
} from '../types/claims';
import axiosInstance from './axiosInstance';

class ClaimsService {
  // Create a new claim
  async createClaim(claimData: CreateClaimData): Promise<ClaimApiResponse> {
    const response = await axiosInstance.post('/claims', claimData);
    return response.data;
  }

  // Get user's claims (as claimant or donor)
  async getUserClaims(
    role: 'claimant' | 'donor' = 'claimant',
    filters: ClaimFilters = {}
  ): Promise<ClaimsListResponse> {
    const params = new URLSearchParams();
    
    if (filters.status) params.append('status', filters.status);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    params.append('role', role);

    const response = await axiosInstance.get(`/claims?${params.toString()}`);
    return response.data;
  }

  // Get claim by ID
  async getClaimById(claimId: string): Promise<ClaimApiResponse> {
    const response = await axiosInstance.get(`/claims/${claimId}`);
    
    // Handle both response structures
    if (response.data.claim) {
      return response.data;
    } else if (response.data.id) {
      // If the response is the claim object directly, wrap it
      return {
        success: true,
        claim: response.data,
        message: 'Claim fetched successfully'
      };
    } else {
      throw new Error('Invalid response structure from API');
    }
  }

  // Update claim (for claimant)
  async updateClaim(claimId: string, updateData: UpdateClaimData): Promise<ClaimApiResponse> {
    const response = await axiosInstance.put(`/claims/${claimId}`, updateData);
    return response.data;
  }

  // Confirm claim (for donor)
  async confirmClaim(claimId: string, acceptanceData: ClaimAcceptanceData): Promise<ClaimApiResponse> {
    const response = await axiosInstance.post(`/claims/${claimId}/confirm`, acceptanceData);
    return response.data;
  }

  // Reject claim (for donor)
  async rejectClaim(claimId: string, rejectionData: ClaimRejectionData): Promise<ClaimApiResponse> {
    const response = await axiosInstance.post(`/claims/${claimId}/reject`, rejectionData);
    return response.data;
  }

  // Cancel claim (for claimant)
  async cancelClaim(claimId: string, reason: string): Promise<ClaimApiResponse> {
    const response = await axiosInstance.post(`/claims/${claimId}/cancel`, { reason });
    return response.data;
  }

  // Complete claim (for donor)
  async completeClaim(claimId: string): Promise<ClaimApiResponse> {
    const response = await axiosInstance.post(`/claims/${claimId}/complete`);
    return response.data;
  }

  // Get claims for a specific donation (for donor)
  async getDonationClaims(donationId: string): Promise<ClaimsListResponse> {
    const response = await axiosInstance.get(`/donations/${donationId}/claims`);
    return response.data;
  }

  // Get claim management data for donor
  async getClaimManagementData(): Promise<ClaimManagementData> {
    const response = await axiosInstance.get('/claims/management');
    return response.data;
  }

  // Get claim statistics
  async getClaimStats(): Promise<{
    totalClaims: number;
    pendingClaims: number;
    confirmedClaims: number;
    completedClaims: number;
    successRate: number;
  }> {
    const response = await axiosInstance.get('/claims/stats');
    return response.data;
  }
}

export default new ClaimsService();