import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import {
  ChangeRoleRequest,
  RoleInfo,
  AvailableRolesResponse,
  ChangeRoleResponse,
  User,
  UserProfile,
  UserAnalytics,
  DonationFilters,
  ClaimFilters,
  AddressData,
  UpdateProfileData,
} from '../types/user';

class UserService {
  /**
   * Get available roles for the current user
   */
  async getAvailableRoles(): Promise<AvailableRolesResponse> {
    try {
      const response = await axiosInstance.get<AvailableRolesResponse>(
        API_ENDPOINTS.USERS.AVAILABLE_ROLES
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting available roles:', error);
      throw error;
    }
  }

  /**
   * Change user role
   */
  async changeRole(changeRoleData: ChangeRoleRequest): Promise<ChangeRoleResponse> {
    try {
      const response = await axiosInstance.put<ChangeRoleResponse>(
        API_ENDPOINTS.USERS.CHANGE_ROLE,
        changeRoleData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error changing role:', error);
      throw error;
    }
  }

  /**
   * Get user profile
   */
  async getProfile(): Promise<User> {
    try {
      const response = await axiosInstance.get<User>(
        API_ENDPOINTS.USERS.PROFILE
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(profileData: UpdateProfileData): Promise<User> {
    try {
      const response = await axiosInstance.put<User>(
        API_ENDPOINTS.USERS.UPDATE_PROFILE,
        profileData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  /**
   * Get user analytics
   */
  async getUserAnalytics(): Promise<UserAnalytics> {
    try {
      const response = await axiosInstance.get<UserAnalytics>(
        API_ENDPOINTS.USERS.ANALYTICS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting user analytics:', error);
      throw error;
    }
  }

  /**
   * Get user donations
   */
  async getUserDonations(filters?: DonationFilters): Promise<{ donations: any[]; pagination: any }> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.category) params.append('category', filters.category);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get(
        `${API_ENDPOINTS.USERS.DONATIONS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting user donations:', error);
      throw error;
    }
  }

  /**
   * Get user claims
   */
  async getUserClaims(filters?: ClaimFilters): Promise<{ claims: any[]; pagination: any }> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get(
        `${API_ENDPOINTS.USERS.CLAIMS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting user claims:', error);
      throw error;
    }
  }

  /**
   * Get user achievements
   */
  async getUserAchievements(): Promise<any[]> {
    try {
      const response = await axiosInstance.get('/users/achievements');
      return response.data;
    } catch (error: any) {
      console.error('Error getting user achievements:', error);
      throw error;
    }
  }

  /**
   * Get user badges
   */
  async getUserBadges(): Promise<any[]> {
    try {
      const response = await axiosInstance.get('/users/badges');
      return response.data;
    } catch (error: any) {
      console.error('Error getting user badges:', error);
      throw error;
    }
  }

  /**
   * Get user addresses
   */
  async getUserAddresses(): Promise<any[]> {
    try {
      const response = await axiosInstance.get<any[]>(
        API_ENDPOINTS.USERS.GET_ADDRESSES
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting user addresses:', error);
      throw error;
    }
  }

  /**
   * Add user address
   */
  async addAddress(addressData: AddressData): Promise<any> {
    try {
      const response = await axiosInstance.post(
        API_ENDPOINTS.USERS.ADD_ADDRESS,
        addressData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error adding user address:', error);
      throw error;
    }
  }

  /**
   * Update user address
   */
  async updateAddress(addressId: string, addressData: AddressData): Promise<any> {
    try {
      const response = await axiosInstance.put(
        API_ENDPOINTS.USERS.UPDATE_ADDRESS(addressId),
        addressData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error updating user address:', error);
      throw error;
    }
  }

  /**
   * Delete user address
   */
  async deleteAddress(addressId: string): Promise<void> {
    try {
      await axiosInstance.delete(
        API_ENDPOINTS.USERS.DELETE_ADDRESS(addressId)
      );
    } catch (error: any) {
      console.error('Error deleting user address:', error);
      throw error;
    }
  }

  /**
   * Get public profile
   */
  async getPublicProfile(userId: string): Promise<User> {
    try {
      const response = await axiosInstance.get<User>(
        API_ENDPOINTS.USERS.PUBLIC_PROFILE(userId)
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting public profile:', error);
      throw error;
    }
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<any> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.USERS.PROFILE);
      return response.data;
    } catch (error: any) {
      console.error('Error getting current user:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  async updateUserProfile(userData: Partial<any>): Promise<any> {
    try {
      const response = await axiosInstance.put(
        API_ENDPOINTS.USERS.UPDATE_PROFILE,
        userData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const userService = new UserService();
export default userService; 