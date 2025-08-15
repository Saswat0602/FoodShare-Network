import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';

// Types
export interface Rating {
  id: string;
  fromUserId: string;
  toUserId: string;
  donationId?: string;
  claimId?: string;
  rating: number;
  review: string;
  isAnonymous: boolean;
  isVerified: boolean;
  moderatedBy?: string;
  moderatedAt?: string;
  moderationReason?: string;
  fromUser: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
  };
  toUser: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
  };
  donation?: {
    id: string;
    title: string;
    category: string;
    subcategory: string;
  };
  claim?: {
    id: string;
    status: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface RatingsResponse {
  ratings: Rating[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface RatingFilters {
  fromUserId?: string;
  toUserId?: string;
  donationId?: string;
  claimId?: string;
  rating?: number;
  isVerified?: boolean;
  page?: number;
  limit?: number;
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface CreateRatingData {
  toUserId: string;
  donationId?: string;
  claimId?: string;
  rating: number;
  review: string;
  isAnonymous?: boolean;
}

export interface UpdateRatingData {
  rating?: number;
  review?: string;
  isAnonymous?: boolean;
}

export interface RatingStats {
  totalRatings: number;
  averageRating: number;
  ratingDistribution: {
    [key: number]: number;
  };
  verifiedRatings: number;
  anonymousRatings: number;
  monthlyStats: {
    ratings: number;
    averageRating: number;
  }[];
}

export interface TopUser {
  id: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  avatar?: string;
  averageRating: number;
  totalRatings: number;
  totalDonations: number;
  totalClaims: number;
}

// Ratings Service Class
class RatingsService {
  /**
   * Get all ratings with filters
   */
  async getRatings(filters: RatingFilters = {}): Promise<RatingsResponse> {
    try {
      const params = new URLSearchParams();
      if (filters.fromUserId) params.append('fromUserId', filters.fromUserId);
      if (filters.toUserId) params.append('toUserId', filters.toUserId);
      if (filters.donationId) params.append('donationId', filters.donationId);
      if (filters.claimId) params.append('claimId', filters.claimId);
      if (filters.rating) params.append('rating', filters.rating.toString());
      if (filters.isVerified !== undefined) params.append('isVerified', filters.isVerified.toString());
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.dateRange) {
        params.append('startDate', filters.dateRange.start);
        params.append('endDate', filters.dateRange.end);
      }

      const response = await axiosInstance.get<RatingsResponse>(
        `${API_ENDPOINTS.RATINGS.LIST}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching ratings:', error);
      throw error;
    }
  }

  /**
   * Get rating by ID
   */
  async getRatingById(id: string): Promise<Rating> {
    try {
      const response = await axiosInstance.get<Rating>(
        API_ENDPOINTS.RATINGS.DETAILS(id)
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching rating:', error);
      throw error;
    }
  }

  /**
   * Create a new rating
   */
  async createRating(ratingData: CreateRatingData): Promise<Rating> {
    try {
      const response = await axiosInstance.post<Rating>(
        API_ENDPOINTS.RATINGS.CREATE,
        ratingData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error creating rating:', error);
      throw error;
    }
  }

  /**
   * Update a rating
   */
  async updateRating(id: string, ratingData: UpdateRatingData): Promise<Rating> {
    try {
      const response = await axiosInstance.put<Rating>(
        API_ENDPOINTS.RATINGS.UPDATE(id),
        ratingData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error updating rating:', error);
      throw error;
    }
  }

  /**
   * Delete a rating
   */
  async deleteRating(id: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete<{ message: string }>(
        API_ENDPOINTS.RATINGS.DELETE(id)
      );
      return response.data;
    } catch (error: any) {
      console.error('Error deleting rating:', error);
      throw error;
    }
  }

  /**
   * Get rating statistics
   */
  async getRatingStats(): Promise<RatingStats> {
    try {
      const response = await axiosInstance.get<RatingStats>(
        API_ENDPOINTS.RATINGS.STATS
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching rating stats:', error);
      throw error;
    }
  }

  /**
   * Get top users by rating
   */
  async getTopUsers(limit: number = 10): Promise<TopUser[]> {
    try {
      const response = await axiosInstance.get<TopUser[]>(
        `${API_ENDPOINTS.RATINGS.TOP_USERS}?limit=${limit}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching top users:', error);
      throw error;
    }
  }

  /**
   * Get ratings for a specific donation
   */
  async getDonationRatings(donationId: string, filters: RatingFilters = {}): Promise<RatingsResponse> {
    try {
      const params = new URLSearchParams();
      if (filters.rating) params.append('rating', filters.rating.toString());
      if (filters.isVerified !== undefined) params.append('isVerified', filters.isVerified.toString());
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get<RatingsResponse>(
        `${API_ENDPOINTS.RATINGS.DONATION_RATINGS(donationId)}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching donation ratings:', error);
      throw error;
    }
  }

  /**
   * Get user's ratings (given and received)
   */
  async getUserRatings(userId: string, type: 'given' | 'received' = 'received', filters: RatingFilters = {}): Promise<RatingsResponse> {
    try {
      const params = new URLSearchParams();
      params.append('type', type);
      if (filters.rating) params.append('rating', filters.rating.toString());
      if (filters.isVerified !== undefined) params.append('isVerified', filters.isVerified.toString());
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get<RatingsResponse>(
        `${API_ENDPOINTS.RATINGS.LIST}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error fetching user ratings:', error);
      throw error;
    }
  }

  /**
   * Search ratings
   */
  async searchRatings(query: string, filters: RatingFilters = {}): Promise<RatingsResponse> {
    try {
      const params = new URLSearchParams();
      params.append('q', query);
      
      if (filters.fromUserId) params.append('fromUserId', filters.fromUserId);
      if (filters.toUserId) params.append('toUserId', filters.toUserId);
      if (filters.donationId) params.append('donationId', filters.donationId);
      if (filters.claimId) params.append('claimId', filters.claimId);
      if (filters.rating) params.append('rating', filters.rating.toString());
      if (filters.isVerified !== undefined) params.append('isVerified', filters.isVerified.toString());
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get<RatingsResponse>(
        `${API_ENDPOINTS.RATINGS.LIST}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Error searching ratings:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const ratingsService = new RatingsService();
export default ratingsService; 