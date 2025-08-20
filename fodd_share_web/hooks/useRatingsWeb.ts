import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import ratingsService from '../services/ratingsService';
import {
  fetchRatings,
  createRating,
  updateRating,
  deleteRating,
  fetchRatingById,
  fetchUserRatings,
  fetchDonationRatings,
  clearError,
} from '../redux/slices/ratingsSlice';
import { CreateRatingDto, UpdateRatingDto } from '../types/ratings';

export const useRatingsWeb = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { ratings, selectedRating, isLoading, error } = useSelector(
    (state: RootState) => state.ratings
  );

  // Fetch ratings
  const fetchAllRatings = useCallback(
    async (filters?: Record<string, unknown>) => {
      return dispatch(fetchRatings(filters as any || {}));
    },
    [dispatch]
  );

  // Create rating
  const createNewRating = useCallback(
    async (ratingData: CreateRatingDto) => {
      return dispatch(createRating(ratingData));
    },
    [dispatch]
  );

  // Get rating by ID
  const getRating = useCallback(
    async (id: string) => {
      return dispatch(fetchRatingById(id));
    },
    [dispatch]
  );

  // Update rating
  const updateRatingById = useCallback(
    async (id: string, updateData: UpdateRatingDto) => {
      return dispatch(updateRating({ id, updateData }));
    },
    [dispatch]
  );

  // Delete rating
  const deleteRatingById = useCallback(
    async (id: string) => {
      return dispatch(deleteRating(id));
    },
    [dispatch]
  );

  // Get user's ratings
  const getMyRatings = useCallback(
    async (userId?: string) => {
      return dispatch(fetchUserRatings({ userId }));
    },
    [dispatch]
  );

  // Get donation ratings
  const getRatingsForDonation = useCallback(
    async (donationId: string) => {
      return dispatch(fetchDonationRatings(donationId));
    },
    [dispatch]
  );

  // Get rating statistics (service call only)
  const getRatingStats = useCallback(async () => {
    try {
      return await ratingsService.getUserRatingStats();
    } catch (error: any) {
      console.error('Error getting rating stats:', error);
      throw error;
    }
  }, []);



  // Clear error
  const clearRatingError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    // State
    ratings,
    currentRating: selectedRating, // Alias for backward compatibility
    isLoading,
    error,
    loading: isLoading, // Alias for backward compatibility

    // Redux actions
    fetchRatings: fetchAllRatings,
    createRating: createNewRating,
    getRatingById: getRating,
    updateRating: updateRatingById,
    deleteRating: deleteRatingById,
    getUserRatings: getMyRatings,
    getDonationRatings: getRatingsForDonation,

    // Service calls
    getRatingStats,

    // Utility actions
    clearError: clearRatingError,
  };
}; 