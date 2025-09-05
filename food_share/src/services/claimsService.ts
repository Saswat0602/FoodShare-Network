import { 
  Claim, 
  CreateClaimData, 
  UpdateClaimData, 
  ClaimFilters, 
  ClaimResponse, 
  ClaimsListResponse,
  ClaimAcceptanceData,
  ClaimRejectionData
} from '../types/claims';

const API_BASE_URL = 'http://localhost:3000/api'; // Update with your server URL

class ClaimsService {
  private async makeRequest<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const defaultHeaders = {
      'Content-Type': 'application/json',
    };

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Create a new claim
  async createClaim(claimData: CreateClaimData): Promise<ClaimResponse> {
    return this.makeRequest<ClaimResponse>('/claims', {
      method: 'POST',
      body: JSON.stringify(claimData),
    });
  }

  // Get user's claims (as claimant or donor)
  async getUserClaims(
    role: 'claimant' | 'donor' = 'claimant',
    filters: ClaimFilters = {}
  ): Promise<ClaimsListResponse> {
    const queryParams = new URLSearchParams();
    
    if (filters.status) queryParams.append('status', filters.status);
    if (filters.page) queryParams.append('page', filters.page.toString());
    if (filters.limit) queryParams.append('limit', filters.limit.toString());
    queryParams.append('role', role);

    return this.makeRequest<ClaimsListResponse>(`/claims?${queryParams.toString()}`);
  }

  // Get claim by ID
  async getClaimById(claimId: string): Promise<ClaimResponse> {
    return this.makeRequest<ClaimResponse>(`/claims/${claimId}`);
  }

  // Update claim (for claimant)
  async updateClaim(claimId: string, updateData: UpdateClaimData): Promise<ClaimResponse> {
    return this.makeRequest<ClaimResponse>(`/claims/${claimId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  // Confirm claim (for donor)
  async confirmClaim(claimId: string, acceptanceData: ClaimAcceptanceData): Promise<ClaimResponse> {
    return this.makeRequest<ClaimResponse>(`/claims/${claimId}/confirm`, {
      method: 'POST',
      body: JSON.stringify(acceptanceData),
    });
  }

  // Reject claim (for donor)
  async rejectClaim(claimId: string, rejectionData: ClaimRejectionData): Promise<ClaimResponse> {
    return this.makeRequest<ClaimResponse>(`/claims/${claimId}/reject`, {
      method: 'POST',
      body: JSON.stringify(rejectionData),
    });
  }

  // Cancel claim (for claimant)
  async cancelClaim(claimId: string, reason: string): Promise<ClaimResponse> {
    return this.makeRequest<ClaimResponse>(`/claims/${claimId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  // Complete claim (for donor)
  async completeClaim(claimId: string): Promise<ClaimResponse> {
    return this.makeRequest<ClaimResponse>(`/claims/${claimId}/complete`, {
      method: 'POST',
    });
  }

  // Get claims for a specific donation (for donor)
  async getDonationClaims(donationId: string): Promise<ClaimsListResponse> {
    return this.makeRequest<ClaimsListResponse>(`/donations/${donationId}/claims`);
  }

  // Get claim statistics
  async getClaimStats(): Promise<{
    totalClaims: number;
    pendingClaims: number;
    confirmedClaims: number;
    completedClaims: number;
    successRate: number;
  }> {
    return this.makeRequest('/claims/stats');
  }
}

export default new ClaimsService();