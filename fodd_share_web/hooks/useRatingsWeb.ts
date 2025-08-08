import { useState, useCallback } from 'react';
import ratingsService from '../services/ratingsService';
import { RatingFilters, CreateRatingDto, UpdateRatingDto } from '../types';

export const useRatingsWeb = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create rating
  const createRating = useCallback(async (ratingData: CreateRatingDto) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ratingsService.createRating(ratingData);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to create rating.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get rating by ID
  const getRatingById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ratingsService.getRatingById(id);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch rating.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update rating
  const updateRating = useCallback(async (id: string, updateData: UpdateRatingDto) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ratingsService.updateRating(id, updateData);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update rating.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete rating
  const deleteRating = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await ratingsService.deleteRating(id);
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to delete rating.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user ratings
  const getUserRatings = useCallback(async (filters?: RatingFilters) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ratingsService.getUserRatings(filters);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch user ratings.';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get ratings for a donation
  const getDonationRatings = useCallback(async (donationId: string, filters?: { page?: number; limit?: number }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ratingsService.getDonationRatings(donationId, filters);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch donation ratings.';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user rating statistics
  const getUserRatingStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await ratingsService.getUserRatingStats();
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch rating stats.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get top rated users
  const getTopRatedUsers = useCallback(async (limit?: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ratingsService.getTopRatedUsers(limit);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch top rated users.';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    createRating,
    getRatingById,
    updateRating,
    deleteRating,
    getUserRatings,
    getDonationRatings,
    getUserRatingStats,
    getTopRatedUsers,
    clearError: () => setError(null),
  };
}; 