import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { 
  Rating, 
  CreateRatingDto, 
  UpdateRatingDto, 
  RatingFilters,
  RatingStats,
  RatingResponse,
  TopRatedUser 
} from '../types';

class RatingsService {
  // Create a new rating
  async createRating(ratingData: CreateRatingDto): Promise<Rating> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.RATINGS.CREATE, ratingData);
      return response.data;
    } catch (error) {
      console.error('Error creating rating:', error);
      throw error;
    }
  }

  // Get user ratings
  async getUserRatings(filters?: RatingFilters): Promise<RatingResponse> {
    try {
      const params = new URLSearchParams();
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.type) params.append('type', filters.type);
      if (filters?.received !== undefined) params.append('received', filters.received.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.RATINGS.LIST}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user ratings:', error);
      throw error;
    }
  }

  // Get rating by ID
  async getRatingById(id: string): Promise<Rating> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.RATINGS.DETAILS(id)}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching rating:', error);
      throw error;
    }
  }

  // Update rating
  async updateRating(id: string, updateData: UpdateRatingDto): Promise<Rating> {
    try {
      const response = await axiosInstance.put(`${API_ENDPOINTS.RATINGS.DETAILS(id)}`, updateData);
      return response.data;
    } catch (error) {
      console.error('Error updating rating:', error);
      throw error;
    }
  }

  // Delete rating
  async deleteRating(id: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.RATINGS.DETAILS(id)}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting rating:', error);
      throw error;
    }
  }

  // Get user rating statistics
  async getUserRatingStats(): Promise<RatingStats> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.RATINGS.STATS);
      return response.data;
    } catch (error) {
      console.error('Error fetching rating stats:', error);
      throw error;
    }
  }

  // Get top rated users
  async getTopRatedUsers(limit?: number): Promise<TopRatedUser[]> {
    try {
      const params = new URLSearchParams();
      if (limit) params.append('limit', limit.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.RATINGS.TOP_USERS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching top rated users:', error);
      throw error;
    }
  }

  // Flag a rating for moderation
  async flagRating(id: string, reason: string): Promise<Rating> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.RATINGS.DETAILS(id)}/flag`, { reason });
      return response.data;
    } catch (error) {
      console.error('Error flagging rating:', error);
      throw error;
    }
  }

  // Get ratings for a specific donation
  async getDonationRatings(donationId: string, filters?: { page?: number; limit?: number }): Promise<RatingResponse> {
    try {
      const params = new URLSearchParams();
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.RATINGS.DONATION_RATINGS(donationId)}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching donation ratings:', error);
      throw error;
    }
  }

  // Search ratings
  async searchRatings(query: string, filters?: RatingFilters): Promise<RatingResponse> {
    try {
      const params = new URLSearchParams();
      params.append('query', query);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.type) params.append('type', filters.type);
      if (filters?.received !== undefined) params.append('received', filters.received.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.RATINGS.LIST}/search?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error searching ratings:', error);
      throw error;
    }
  }
}

export const ratingsService = new RatingsService();
export default ratingsService; 