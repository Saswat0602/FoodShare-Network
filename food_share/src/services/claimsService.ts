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
import { API_CONFIG } from '../config';
import { API_ENDPOINTS } from '../config/endpoints';
import { getStoredAccessToken } from '../utils/authPersistence';

const API_BASE_URL = API_CONFIG.BASE_URL;

class ClaimsService {
  private async makeRequest<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    console.log('🔗 ClaimsService Request:', {
      method: options.method || 'GET',
      url,
      endpoint,
      baseURL: API_BASE_URL,
      headers: options.headers,
      body: options.body
    });
    
    // Get authentication token
    let authToken = null;
    try {
      authToken = await getStoredAccessToken();
      console.log('🔑 Claims auth token:', authToken ? `${authToken.substring(0, 20)}...` : 'No token');
    } catch (error) {
      console.error('❌ Error getting auth token for claims:', error);
    }

    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add authorization header if token exists
    if (authToken) {
      defaultHeaders['Authorization'] = `Bearer ${authToken}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      console.log('📤 Making claims request to:', url);
      console.log('📤 Request headers:', config.headers);
      const response = await fetch(url, config);
      
      console.log('📥 Claims response:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        url: response.url
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Claims API error:', {
          status: response.status,
          statusText: response.statusText,
          errorData,
          url
        });
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Claims API success:', { endpoint, dataLength: JSON.stringify(data).length });
      return data;
    } catch (error) {
      console.error('❌ Claims API request failed:', {
        error: error.message,
        url,
        endpoint,
        method: options.method || 'GET'
      });
      throw error;
    }
  }

  // Create a new claim
  async createClaim(claimData: CreateClaimData): Promise<ClaimResponse> {
    return this.makeRequest<ClaimResponse>(API_ENDPOINTS.CLAIMS.CREATE, {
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

    return this.makeRequest<ClaimsListResponse>(`${API_ENDPOINTS.CLAIMS.LIST}?${queryParams.toString()}`);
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