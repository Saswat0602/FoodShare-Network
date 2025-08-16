import { useState, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import ratingsService from '../services/ratingsService';
import {
  Rating,
  RatingsResponse,
  RatingFilters,
  CreateRatingData,
  UpdateRatingData,
  RatingStats,
  TopUser,
} from '../types/ratings';
import { RootState } from '../redux/store';

export const useRatings = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [currentRating, setCurrentRating] = useState<Rating | null>(null);
  const [stats, setStats] = useState<RatingStats | null>(null);
  const [topUsers, setTopUsers] = useState<TopUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  // Get all ratings
  const getRatings = useCallback(async (filters: RatingFilters = {}): Promise<Rating[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await ratingsService.getRatings(filters);
      setRatings(response.ratings);
      setPagination(response.pagination);
      return response.ratings;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get ratings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get rating by ID
  const getRatingById = useCallback(async (id: string): Promise<Rating> => {
    setLoading(true);
    setError(null);
    try {
      const rating = await ratingsService.getRatingById(id);
      setCurrentRating(rating);
      return rating;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get rating';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create rating
  const createRating = useCallback(async (ratingData: CreateRatingData): Promise<Rating> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const rating = await ratingsService.createRating(ratingData);
      // Add to current ratings list
      setRatings(prev => [rating, ...prev]);
      return rating;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to create rating';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Update rating
  const updateRating = useCallback(async (id: string, ratingData: UpdateRatingData): Promise<Rating> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedRating = await ratingsService.updateRating(id, ratingData);
      
      // Update in current ratings list
      setRatings(prev => 
        prev.map(rating => 
          rating.id === id ? updatedRating : rating
        )
      );
      
      // Update current rating if it's the one being updated
      if (currentRating?.id === id) {
        setCurrentRating(updatedRating);
      }
      
      return updatedRating;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update rating';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id, currentRating?.id]);

  // Delete rating
  const deleteRating = useCallback(async (id: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await ratingsService.deleteRating(id);
      
      // Remove from current ratings list
      setRatings(prev => prev.filter(rating => rating.id !== id));
      
      // Clear current rating if it's the one being deleted
      if (currentRating?.id === id) {
        setCurrentRating(null);
      }
      
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to delete rating';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id, currentRating?.id]);

  // Get rating statistics
  const getRatingStats = useCallback(async (): Promise<RatingStats> => {
    setLoading(true);
    setError(null);
    try {
      const ratingStats = await ratingsService.getRatingStats();
      setStats(ratingStats);
      return ratingStats;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get rating stats';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get top users
  const getTopUsers = useCallback(async (limit: number = 10): Promise<TopUser[]> => {
    setLoading(true);
    setError(null);
    try {
      const topUsersList = await ratingsService.getTopRatedUsers(limit);
      setTopUsers(topUsersList);
      return topUsersList;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get top users';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get donation ratings
  const getDonationRatings = useCallback(async (donationId: string, filters: RatingFilters = {}): Promise<Rating[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await ratingsService.getDonationRatings(donationId, filters);
      setRatings(response.ratings);
      setPagination(response.pagination);
      return response.ratings;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get donation ratings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user ratings
  const getUserRatings = useCallback(async (userId: string, type: 'given' | 'received' = 'received', filters: RatingFilters = {}): Promise<Rating[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await ratingsService.getUserRatings(userId, filters);
      setRatings(response.ratings);
      setPagination(response.pagination);
      return response.ratings;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get user ratings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Search ratings
  const searchRatings = useCallback(async (query: string, filters: RatingFilters = {}): Promise<Rating[]> => {
    setLoading(true);
    setError(null);
    try {
      // Note: searchRatings method not available in current service
      // Using getRatings with filters instead
      const response = await ratingsService.getRatings(filters);
      setRatings(response.ratings);
      setPagination(response.pagination);
      return response.ratings;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to search ratings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Load initial data
  useEffect(() => {
    getRatingStats();
    getTopUsers();
  }, [getRatingStats, getTopUsers]);

  return {
    // Data
    ratings,
    currentRating,
    stats,
    topUsers,
    pagination,
    
    // Actions
    getRatings,
    getRatingById,
    createRating,
    updateRating,
    deleteRating,
    getRatingStats,
    getTopUsers,
    getDonationRatings,
    getUserRatings,
    searchRatings,
    
    // State
    loading,
    error,
    clearError: () => setError(null),
  };
};