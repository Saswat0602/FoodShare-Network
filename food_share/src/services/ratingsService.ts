import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';
import { ParamBuilder } from '../utils/paramBuilder';

import { logger } from '../utils/logger';
import  { Rating,
  RatingsResponse,
  RatingFilters,
  CreateRatingData,
  UpdateRatingData,
  RatingStats,
  TopUser
} from '../types/ratings';

// Ratings Service Class
class RatingsService {
  /**
   * Get all ratings with filters
   */
  async getRatings(filters: RatingFilters = {}): Promise<RatingsResponse> {
    try {
      const booleanFields = ['isVerified'];
      const mappings = ParamBuilder.createMappings(filters, [], booleanFields);
      const params = ParamBuilder.buildParams(filters, mappings);
      
      // Handle date range manually
      if (filters.dateRange) {
        params.append('startDate', filters.dateRange.start);
        params.append('endDate', filters.dateRange.end);
      }

      const response = await axiosInstance.get<RatingsResponse>(
        `${API_ENDPOINTS.RATINGS.LIST}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching ratings:', error);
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
      logger.error('Error fetching rating:', error);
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
      logger.error('Error creating rating:', error);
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
      logger.error('Error updating rating:', error);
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
      logger.error('Error deleting rating:', error);
      throw error;
    }
  }

  /**
   * Get ratings for a specific user
   */
  async getUserRatings(userId: string, filters: RatingFilters = {}): Promise<RatingsResponse> {
    try {
      const params = ParamBuilder.buildSimpleParams(filters);
      const response = await axiosInstance.get<RatingsResponse>(
        `${API_ENDPOINTS.RATINGS.USER_RATINGS(userId)}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching user ratings:', error);
      throw error;
    }
  }

  /**
   * Get ratings for a specific donation
   */
  async getDonationRatings(donationId: string, filters: RatingFilters = {}): Promise<RatingsResponse> {
    try {
      const params = ParamBuilder.buildSimpleParams(filters);
      const response = await axiosInstance.get<RatingsResponse>(
        `${API_ENDPOINTS.RATINGS.DONATION_RATINGS(donationId)}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching donation ratings:', error);
      throw error;
    }
  }

  /**
   * Get rating statistics
   */
  async getRatingStats(userId?: string): Promise<RatingStats> {
    try {
      const url = userId 
        ? `${API_ENDPOINTS.RATINGS.STATS}?userId=${userId}`
        : API_ENDPOINTS.RATINGS.STATS;
      
      const response = await axiosInstance.get<RatingStats>(url);
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching rating stats:', error);
      throw error;
    }
  }

  /**
   * Get top rated users
   */
  async getTopRatedUsers(limit: number = 10): Promise<TopUser[]> {
    try {
      const response = await axiosInstance.get<TopUser[]>(
        `${API_ENDPOINTS.RATINGS.TOP_USERS}?limit=${limit}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching top rated users:', error);
      throw error;
    }
  }

  // Note: Some endpoints like REPORT, MODERATE, PENDING, ANALYTICS
  // are not available in the current API_ENDPOINTS configuration
  // These methods can be implemented when the backend endpoints are available
}

export default new RatingsService(); 