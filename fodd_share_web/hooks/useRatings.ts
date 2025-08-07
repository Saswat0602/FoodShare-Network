import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import ratingsService from '../services/ratingsService';
import { 
  Rating, 
  CreateRatingDto, 
  UpdateRatingDto, 
  RatingFilters,
  RatingStats,
  RatingResponse,
  TopRatedUser 
} from '../types';

export const useRatings = () => {
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<RatingStats | null>(null);
  const [topUsers, setTopUsers] = useState<TopRatedUser[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const user = useSelector((state: RootState) => state.auth.user);

  // Fetch user ratings
  const fetchUserRatings = useCallback(async (filters?: RatingFilters) => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const response = await ratingsService.getUserRatings(filters);
      setRatings(response.ratings);
      setPagination(response.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch ratings');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch rating statistics
  const fetchRatingStats = useCallback(async () => {
    if (!user) return;

    try {
      const response = await ratingsService.getUserRatingStats();
      setStats(response);
    } catch (err: any) {
      console.error('Error fetching rating stats:', err);
    }
  }, [user]);

  // Fetch top rated users
  const fetchTopRatedUsers = useCallback(async (limit?: number) => {
    try {
      const response = await ratingsService.getTopRatedUsers(limit);
      setTopUsers(response);
    } catch (err: any) {
      console.error('Error fetching top rated users:', err);
    }
  }, []);

  // Create a new rating
  const createRating = useCallback(async (ratingData: CreateRatingDto): Promise<Rating | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const newRating = await ratingsService.createRating(ratingData);
      setRatings(prev => [newRating, ...prev]);
      return newRating;
    } catch (err: any) {
      setError(err.message || 'Failed to create rating');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Update a rating
  const updateRating = useCallback(async (id: string, updateData: UpdateRatingDto): Promise<Rating | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const updatedRating = await ratingsService.updateRating(id, updateData);
      setRatings(prev => prev.map(rating => 
        rating.id === id ? updatedRating : rating
      ));
      return updatedRating;
    } catch (err: any) {
      setError(err.message || 'Failed to update rating');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Delete a rating
  const deleteRating = useCallback(async (id: string): Promise<boolean> => {
    if (!user) return false;

    setLoading(true);
    setError(null);

    try {
      await ratingsService.deleteRating(id);
      setRatings(prev => prev.filter(rating => rating.id !== id));
      return true;
    } catch (err: any) {
      setError(err.message || 'Failed to delete rating');
      return false;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Flag a rating
  const flagRating = useCallback(async (id: string, reason: string): Promise<Rating | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const flaggedRating = await ratingsService.flagRating(id, reason);
      setRatings(prev => prev.map(rating => 
        rating.id === id ? flaggedRating : rating
      ));
      return flaggedRating;
    } catch (err: any) {
      setError(err.message || 'Failed to flag rating');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Get donation ratings
  const getDonationRatings = useCallback(async (donationId: string, filters?: { page?: number; limit?: number }): Promise<RatingResponse | null> => {
    try {
      const response = await ratingsService.getDonationRatings(donationId, filters);
      return response;
    } catch (err: any) {
      console.error('Error fetching donation ratings:', err);
      return null;
    }
  }, []);

  // Search ratings
  const searchRatings = useCallback(async (query: string, filters?: RatingFilters): Promise<Rating[] | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const response = await ratingsService.searchRatings(query, filters);
      return response.ratings;
    } catch (err: any) {
      setError(err.message || 'Failed to search ratings');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Refresh ratings
  const refreshRatings = useCallback(async () => {
    await fetchUserRatings();
    await fetchRatingStats();
  }, [fetchUserRatings, fetchRatingStats]);

  // Load initial data
  useEffect(() => {
    if (user) {
      fetchUserRatings();
      fetchRatingStats();
      fetchTopRatedUsers();
    }
  }, [user, fetchUserRatings, fetchRatingStats, fetchTopRatedUsers]);

  return {
    ratings,
    loading,
    error,
    stats,
    topUsers,
    pagination,
    fetchUserRatings,
    createRating,
    updateRating,
    deleteRating,
    flagRating,
    getDonationRatings,
    searchRatings,
    clearError,
    refreshRatings,
  };
}; 