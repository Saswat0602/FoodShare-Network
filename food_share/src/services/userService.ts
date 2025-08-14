import axiosInstance, { API_ENDPOINTS } from './axiosInstance';

export interface ChangeRoleRequest {
  newRole: string;
  reason?: string;
  updateCapabilities?: boolean;
}

export interface RoleInfo {
  role: string;
  name: string;
  description: string;
  capabilities: string[];
}

export interface AvailableRolesResponse {
  currentRole: string;
  availableRoles: RoleInfo[];
}

export interface ChangeRoleResponse {
  message: string;
  user: User;
  oldRole: string;
  newRole: string;
}

export interface User {
  id: string;
  email: string;
  phone?: string;
  role: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  profile?: UserProfile;
}

export interface UserProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  bio?: string;
  avatar?: string;
  organizationName?: string;
  canMakeDonations: boolean;
  canReceiveDonations: boolean;
  canVolunteer: boolean;
  totalDonations: number;
  totalClaims: number;
  totalVolunteerHours: number;
  impactScore: number;
  averageRating: number;
  totalRatings: number;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserAnalytics {
  totalDonations: number;
  totalClaims: number;
  totalVolunteerHours: number;
  averageRating: number;
  totalRatings: number;
  impactScore: number;
  totalAchievements: number;
  totalBadges: number;
  totalPoints: number;
  followersCount: number;
  followingCount: number;
  currentDonationStreak: number;
  longestDonationStreak: number;
  currentClaimStreak: number;
  longestClaimStreak: number;
  totalCarbonSaved: number;
  totalMoneySaved: number;
  totalPeopleHelped: number;
  recentDonations: number;
  recentClaims: number;
  recentRatings: number;
  profileCompleteness: number;
  monthlyStats: Record<string, any>;
}

export interface DonationFilters {
  status?: string;
  category?: string;
  page?: number;
  limit?: number;
}

export interface ClaimFilters {
  status?: string;
  page?: number;
  limit?: number;
}

export interface AddressData {
  type: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
  label?: string;
}

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  bio?: string;
  story?: string;
  avatar?: string;
  organizationName?: string;
  organizationLicense?: string;
  taxId?: string;
  website?: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  serviceRadius?: number;
  specializations?: string[];
  canReceiveDonations?: boolean;
  canMakeDonations?: boolean;
  canVolunteer?: boolean;
  preferredDonationTypes?: string[];
  maxPickupDistance?: number;
  vehicleType?: string;
  availabilitySchedule?: Record<string, any>;
  isPublic?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  showAddress?: boolean;
  profileTheme?: string;
  profileLayout?: string;
  socialLinks?: Record<string, string>;
}

class UserService {
  /**
   * Get available roles for the current user
   */
  async getAvailableRoles(): Promise<AvailableRolesResponse> {
    const response = await axiosInstance.get('/users/roles/available');
    return response.data;
  }

  /**
   * Change user role
   */
  async changeRole(changeRoleData: ChangeRoleRequest): Promise<ChangeRoleResponse> {
    const response = await axiosInstance.put('/users/roles/change', changeRoleData);
    return response.data;
  }

  /**
   * Get user profile
   */
  async getProfile(): Promise<User> {
    const response = await axiosInstance.get(API_ENDPOINTS.USERS.PROFILE);
    return response.data;
  }

  /**
   * Update user profile
   */
  async updateProfile(profileData: UpdateProfileData): Promise<User> {
    const response = await axiosInstance.put(API_ENDPOINTS.USERS.UPDATE_PROFILE, profileData);
    return response.data;
  }

  /**
   * Get user analytics
   */
  async getUserAnalytics(): Promise<UserAnalytics> {
    const response = await axiosInstance.get(API_ENDPOINTS.USERS.ANALYTICS);
    return response.data;
  }

  /**
   * Get user donations
   */
  async getUserDonations(filters?: DonationFilters): Promise<{ donations: any[]; pagination: any }> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.DONATIONS}?${params.toString()}`);
    return response.data;
  }

  /**
   * Get user claims
   */
  async getUserClaims(filters?: ClaimFilters): Promise<{ claims: any[]; pagination: any }> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.CLAIMS}?${params.toString()}`);
    return response.data;
  }

  /**
   * Get user achievements
   */
  async getUserAchievements(): Promise<any[]> {
    const response = await axiosInstance.get('/users/achievements');
    return response.data;
  }

  /**
   * Get user badges
   */
  async getUserBadges(): Promise<any[]> {
    const response = await axiosInstance.get('/users/badges');
    return response.data;
  }

  /**
   * Add user address
   */
  async addAddress(addressData: AddressData): Promise<any> {
    const response = await axiosInstance.post(API_ENDPOINTS.USERS.ADD_ADDRESS, addressData);
    return response.data;
  }

  /**
   * Update user address
   */
  async updateAddress(addressId: string, addressData: AddressData): Promise<any> {
    const response = await axiosInstance.put(`/users/addresses/${addressId}`, addressData);
    return response.data;
  }

  /**
   * Delete user address
   */
  async deleteAddress(addressId: string): Promise<void> {
    await axiosInstance.delete(`/users/addresses/${addressId}`);
  }

  /**
   * Get public profile
   */
  async getPublicProfile(userId: string): Promise<User> {
    const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.PUBLIC_PROFILE}/${userId}/public`);
    return response.data;
  }
}

export const userService = new UserService(); 