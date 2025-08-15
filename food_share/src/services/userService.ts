import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';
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
  UserPreferences,
  Achievement,
  Badge,
  Streak,
  ImpactStat,
  DietaryPreference,
  SocialConnection,
} from '../types/user';

class UserService {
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

  async getUserDonations(filters?: DonationFilters): Promise<{ donations: any[]; pagination: any }> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.category) params.append('category', filters.category);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.search) params.append('search', filters.search);

      const response = await axiosInstance.get(
        `${API_ENDPOINTS.USERS.DONATIONS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting user donations:', error);
      throw error;
    }
  }

  async getUserClaims(filters?: ClaimFilters): Promise<{ claims: any[]; pagination: any }> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.search) params.append('search', filters.search);

      const response = await axiosInstance.get(
        `${API_ENDPOINTS.USERS.CLAIMS}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting user claims:', error);
      throw error;
    }
  }

  async getUserAchievements(): Promise<Achievement[]> {
    try {
      const response = await axiosInstance.get<Achievement[]>(
        API_ENDPOINTS.USERS.ACHIEVEMENTS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting user achievements:', error);
      throw error;
    }
  }

  async getUserBadges(): Promise<Badge[]> {
    try {
      const response = await axiosInstance.get<Badge[]>(
        API_ENDPOINTS.USERS.BADGES
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting user badges:', error);
      throw error;
    }
  }

  async getUserStreaks(): Promise<Streak[]> {
    try {
      const response = await axiosInstance.get<Streak[]>(
        API_ENDPOINTS.USERS.STREAKS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting user streaks:', error);
      throw error;
    }
  }

  async getFollowers(): Promise<SocialConnection[]> {
    try {
      const response = await axiosInstance.get<SocialConnection[]>(
        API_ENDPOINTS.USERS.FOLLOWERS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting followers:', error);
      throw error;
    }
  }

  async getFollowing(): Promise<SocialConnection[]> {
    try {
      const response = await axiosInstance.get<SocialConnection[]>(
        API_ENDPOINTS.USERS.FOLLOWING
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting following:', error);
      throw error;
    }
  }

  async getUserPreferences(): Promise<UserPreferences> {
    try {
      const response = await axiosInstance.get<UserPreferences>(
        API_ENDPOINTS.USERS.PREFERENCES
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting user preferences:', error);
      throw error;
    }
  }

  async updatePreferences(preferences: Partial<UserPreferences>): Promise<UserPreferences> {
    try {
      const response = await axiosInstance.put<UserPreferences>(
        API_ENDPOINTS.USERS.PREFERENCES,
        preferences
      );
      return response.data;
    } catch (error: any) {
      console.error('Error updating user preferences:', error);
      throw error;
    }
  }

  async getDietaryPreferences(): Promise<DietaryPreference[]> {
    try {
      const response = await axiosInstance.get<DietaryPreference[]>(
        API_ENDPOINTS.USERS.DIETARY_PREFERENCES
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting dietary preferences:', error);
      throw error;
    }
  }

  async getImpactStats(): Promise<ImpactStat[]> {
    try {
      const response = await axiosInstance.get<ImpactStat[]>(
        API_ENDPOINTS.USERS.IMPACT_STATS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error getting impact stats:', error);
      throw error;
    }
  }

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

  async getCurrentUser(): Promise<User> {
    try {
      const response = await axiosInstance.get<User>(API_ENDPOINTS.USERS.PROFILE);
      return response.data;
    } catch (error: any) {
      console.error('Error getting current user:', error);
      throw error;
    }
  }

  async updateUserProfile(userData: Partial<UserProfile>): Promise<UserProfile> {
    try {
      const response = await axiosInstance.put<UserProfile>(
        API_ENDPOINTS.USERS.UPDATE_PROFILE,
        userData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  async uploadAvatar(imageUri: string): Promise<{ avatarUrl: string }> {
    try {
      const formData = new FormData();
      formData.append('avatar', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'avatar.jpg',
      } as any);

      const response = await axiosInstance.post<{ avatarUrl: string }>(
        API_ENDPOINTS.USERS.UPLOAD_AVATAR,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      throw error;
    }
  }
}

const userService = new UserService();
export default userService; 