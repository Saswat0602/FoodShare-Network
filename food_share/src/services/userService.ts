import axiosInstance, { API_ENDPOINTS } from './axiosInstance';

// Types
export interface UserAnalytics {
  totalDonations: number;
  activeDonations: number;
  claimedDonations: number;
  completedDonations: number;
  expiredDonations: number;
  cancelledDonations: number;
  totalClaims: number;
  pendingClaims: number;
  confirmedClaims: number;
  scheduledClaims: number;
  completedClaims: number;
  cancelledClaims: number;
  averageRating: number;
  totalRatings: number;
  receivedRatings: number;
  givenRatings: number;
  totalImpact: number;
  recentDonations: any[];
  recentClaims: any[];
  profileCompleteness: number;
}

export interface DonationFilters {
  status?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export interface ClaimFilters {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export interface UpdateProfileData {
  profile?: {
    firstName?: string;
    lastName?: string;
    displayName?: string;
    bio?: string;
    organizationName?: string;
    serviceRadius?: number;
    specializations?: string[];
  };
  addresses?: any[];
}

// User Service Class
class UserService {
  // Get user profile
  async getProfile(): Promise<any> {
    const response = await axiosInstance.get(API_ENDPOINTS.USERS.PROFILE);
    return response.data;
  }

  // Update user profile
  async updateProfile(data: UpdateProfileData): Promise<any> {
    const response = await axiosInstance.put(API_ENDPOINTS.USERS.UPDATE_PROFILE, data);
    return response.data;
  }

  // Get user analytics
  async getAnalytics(): Promise<{ user: any; analytics: UserAnalytics }> {
    const response = await axiosInstance.get(API_ENDPOINTS.USERS.ANALYTICS);
    return response.data;
  }

  // Get user donations with filters
  async getDonations(filters?: DonationFilters): Promise<{
    donations: any[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const params = new URLSearchParams();
    
    if (filters?.status) params.append('status', filters.status);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom);
    if (filters?.dateTo) params.append('dateTo', filters.dateTo);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.DONATIONS}?${params.toString()}`);
    return response.data;
  }

  // Get user claims with filters
  async getClaims(filters?: ClaimFilters): Promise<{
    claims: any[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const params = new URLSearchParams();
    
    if (filters?.status) params.append('status', filters.status);
    if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom);
    if (filters?.dateTo) params.append('dateTo', filters.dateTo);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.CLAIMS}?${params.toString()}`);
    return response.data;
  }

  // Get public profile
  async getPublicProfile(userId: string): Promise<any> {
    const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.PUBLIC_PROFILE}/${userId}`);
    return response.data;
  }

  // Add address
  async addAddress(addressData: any): Promise<any> {
    const response = await axiosInstance.post(API_ENDPOINTS.USERS.ADD_ADDRESS, addressData);
    return response.data;
  }

  // Upload avatar
  async uploadAvatar(imageUri: string): Promise<{ avatarUrl: string }> {
    const formData = new FormData();
    formData.append('avatar', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'avatar.jpg',
    } as any);

    const response = await axiosInstance.post(
      API_ENDPOINTS.USERS.UPLOAD_AVATAR,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }
}

// Export singleton instance
export const userService = new UserService();
export default userService; 