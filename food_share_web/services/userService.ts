import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { User, UserProfile, MonthlyStats, AvailabilitySchedule, SocialLinks, AddressData, PaginationInfo } from '../types/user';
import { Donation } from '../types/donations';
import { Claim } from '../types/claims';

// Types for comprehensive profile features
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
  monthlyStats: MonthlyStats;
}

export interface Achievement {
  id: string;
  type: string;
  title: string;
  description: string;
  icon?: string;
  points: number;
  unlockedAt: string;
  metadata?: Record<string, unknown>;
}

export interface Badge {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  earnedAt: string;
  metadata?: Record<string, unknown>;
}

export interface Streak {
  id: string;
  type: string;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate?: string;
  startDate: string;
}

export interface ImpactStat {
  id: string;
  date: string;
  donationsMade: number;
  donationsReceived: number;
  claimsMade: number;
  claimsReceived: number;
  volunteerHours: number;
  carbonSaved: number;
  moneySaved: number;
  peopleHelped: number;
}

export interface UserPreferences {
  pushNotifications: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  newDonations: boolean;
  donationUpdates: boolean;
  claimUpdates: boolean;
  pickupReminders: boolean;
  ratingNotifications: boolean;
  achievementNotifications: boolean;
  socialNotifications: boolean;
  profileVisibility: string;
  showLocation: boolean;
  showContactInfo: boolean;
  allowMessages: boolean;
  language: string;
  theme: string;
  fontSize: string;
  autoRefresh: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
}

export interface DietaryPreference {
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  isDairyFree: boolean;
  isNutFree: boolean;
  allergens: string[];
  healthGoals: string[];
  preferOrganic: boolean;
  preferLocal: boolean;
  preferFresh: boolean;
  notes?: string;
}

export interface SocialConnection {
  id: string;
  follower: {
    id: string;
    profile: {
      firstName: string;
      lastName: string;
      displayName?: string;
      avatar?: string;
    };
  };
  following: {
    id: string;
    profile: {
      firstName: string;
      lastName: string;
      displayName?: string;
      avatar?: string;
    };
  };
  createdAt: string;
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
  availabilitySchedule?: AvailabilitySchedule;
  isPublic?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  showAddress?: boolean;
  profileTheme?: string;
  profileLayout?: string;
  socialLinks?: SocialLinks;
}

class UserService {
  async getProfile(): Promise<UserProfile> {
    const response = await axiosInstance.get(API_ENDPOINTS.USERS.PROFILE);
    return response.data;
  }

  // Get current user (alias for getProfile)
  async getCurrentUser(): Promise<User> {
    const response = await axiosInstance.get(API_ENDPOINTS.USERS.PROFILE);
    return response.data;
  }

  // Update user profile
  async updateUserProfile(userData: Partial<UserProfile>): Promise<UserProfile> {
    const response = await axiosInstance.put(API_ENDPOINTS.USERS.UPDATE_PROFILE, userData);
    return response.data;
  }

  // Get available roles
  async getAvailableRoles(): Promise<{ roles: string[] }> {
    const response = await axiosInstance.get('/users/available-roles');
    return response.data;
  }

  // Change user role
  async changeRole(roleData: { newRole: string; reason?: string; updateCapabilities?: boolean }): Promise<{ message: string }> {
    const response = await axiosInstance.put('/users/change-role', roleData);
    return response.data;
  }

  // Get user addresses
  async getUserAddresses(): Promise<AddressData[]> {
    const response = await axiosInstance.get('/users/addresses');
    return response.data;
  }

  // Update address
  async updateAddress(addressId: string, addressData: AddressData): Promise<AddressData> {
    const response = await axiosInstance.put(`/users/addresses/${addressId}`, addressData);
    return response.data;
  }

  // Delete address
  async deleteAddress(addressId: string): Promise<void> {
    await axiosInstance.delete(`/users/addresses/${addressId}`);
  }

  async updateProfile(data: UpdateProfileData): Promise<UserProfile> {
    const response = await axiosInstance.put(API_ENDPOINTS.USERS.UPDATE_PROFILE, data);
    return response.data;
  }

  async getAnalytics(): Promise<{ user: UserProfile; analytics: UserAnalytics }> {
    const response = await axiosInstance.get(API_ENDPOINTS.USERS.ANALYTICS);
    return response.data;
  }

  async getDonations(filters?: DonationFilters): Promise<{ donations: Donation[]; pagination: PaginationInfo; }> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.DONATIONS}?${params}`);
    return response.data;
  }

  async getClaims(filters?: ClaimFilters): Promise<{ claims: Claim[]; pagination: PaginationInfo; }> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.CLAIMS}?${params}`);
    return response.data;
  }

  async getPublicProfile(userId: string): Promise<UserProfile> {
    const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.PUBLIC_PROFILE}/${userId}`);
    return response.data;
  }

  async addAddress(addressData: Omit<AddressData, 'id'>): Promise<AddressData> {
    const response = await axiosInstance.post(API_ENDPOINTS.USERS.ADD_ADDRESS, addressData);
    return response.data;
  }

  async uploadAvatar(imageUri: string): Promise<{ avatarUrl: string }> {
    const formData = new FormData();
    formData.append('avatar', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'avatar.jpg'
    } as unknown as Blob);

    const response = await axiosInstance.post(API_ENDPOINTS.USERS.UPLOAD_AVATAR, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }

  // NEW: Achievement methods
  async getAchievements(): Promise<Achievement[]> {
    const response = await axiosInstance.get('/users/achievements');
    return response.data;
  }

  // NEW: Badge methods
  async getBadges(): Promise<Badge[]> {
    const response = await axiosInstance.get('/users/badges');
    return response.data;
  }

  // NEW: Streak methods
  async getStreaks(): Promise<Streak[]> {
    const response = await axiosInstance.get('/users/streaks');
    return response.data;
  }

  // NEW: Social connection methods
  async followUser(userId: string): Promise<SocialConnection> {
    const response = await axiosInstance.post(`/users/follow/${userId}`);
    return response.data;
  }

  async unfollowUser(userId: string): Promise<void> {
    await axiosInstance.delete(`/users/follow/${userId}`);
  }

  async getFollowers(): Promise<SocialConnection[]> {
    const response = await axiosInstance.get('/users/followers');
    return response.data;
  }

  async getFollowing(): Promise<SocialConnection[]> {
    const response = await axiosInstance.get('/users/following');
    return response.data;
  }

  async getUserFollowers(userId: string): Promise<SocialConnection[]> {
    const response = await axiosInstance.get(`/users/followers/${userId}`);
    return response.data;
  }

  async getUserFollowing(userId: string): Promise<SocialConnection[]> {
    const response = await axiosInstance.get(`/users/following/${userId}`);
    return response.data;
  }

  // NEW: Preferences methods
  async getPreferences(): Promise<UserPreferences> {
    const response = await axiosInstance.get('/users/preferences');
    return response.data;
  }

  async updatePreferences(preferences: Partial<UserPreferences>): Promise<UserPreferences> {
    const response = await axiosInstance.put('/users/preferences', preferences);
    return response.data;
  }

  // NEW: Dietary preferences methods
  async getDietaryPreferences(): Promise<DietaryPreference> {
    const response = await axiosInstance.get('/users/dietary-preferences');
    return response.data;
  }

  async updateDietaryPreferences(preferences: Partial<DietaryPreference>): Promise<DietaryPreference> {
    const response = await axiosInstance.put('/users/dietary-preferences', preferences);
    return response.data;
  }

  // NEW: Impact stats methods
  async getImpactStats(days: number = 30): Promise<ImpactStat[]> {
    const response = await axiosInstance.get(`/users/impact-stats?days=${days}`);
    return response.data;
  }

  async addImpactStat(impactData: {
    donationsMade?: number;
    donationsReceived?: number;
    claimsMade?: number;
    claimsReceived?: number;
    volunteerHours?: number;
    carbonSaved?: number;
    moneySaved?: number;
    peopleHelped?: number;
  }): Promise<ImpactStat> {
    const response = await axiosInstance.post('/users/impact-stats', impactData);
    return response.data;
  }
}

export const userService = new UserService();
export default userService; 