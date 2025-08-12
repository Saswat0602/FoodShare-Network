import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import {
  fetchRatings,
  fetchRatingById,
  createRating,
  updateRating,
  deleteRating,
  fetchRatingStats,
  fetchTopUsers,
  fetchDonationRatings,
  setFilters,
  clearFilters,
  setSelectedRating,
  clearError,
} from '../redux/slices/ratingsSlice';
import { RatingFilters, CreateRatingDto, UpdateRatingDto } from '../types';

export const useRatings = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    ratings,
    filteredRatings,
    selectedRating,
    filters,
    stats,
    isLoading,
    error,
    pagination,
  } = useSelector((state: RootState) => state.ratings);

  // Fetch ratings with filters
  const getRatings = useCallback((filters?: RatingFilters) => {
    dispatch(fetchRatings(filters || {}));
  }, [dispatch]);

  // Get rating by ID
  const getRatingById = useCallback((id: string) => {
    dispatch(fetchRatingById(id));
  }, [dispatch]);

  // Create new rating
  const createNewRating = useCallback((ratingData: CreateRatingDto) => {
    return dispatch(createRating(ratingData));
  }, [dispatch]);

  // Update existing rating
  const updateExistingRating = useCallback((id: string, updateData: UpdateRatingDto) => {
    return dispatch(updateRating({ id, updateData }));
  }, [dispatch]);

  // Delete rating
  const deleteExistingRating = useCallback((id: string) => {
    return dispatch(deleteRating(id));
  }, [dispatch]);

  // Get rating statistics
  const getRatingStats = useCallback(() => {
    dispatch(fetchRatingStats());
  }, [dispatch]);

  // Get top users
  const getTopUsers = useCallback(() => {
    dispatch(fetchTopUsers());
  }, [dispatch]);

  // Get donation ratings
  const getDonationRatings = useCallback((donationId: string) => {
    dispatch(fetchDonationRatings(donationId));
  }, [dispatch]);

  // Set filters
  const applyFilters = useCallback((newFilters: RatingFilters) => {
    dispatch(setFilters(newFilters));
  }, [dispatch]);

  // Clear filters
  const resetFilters = useCallback(() => {
    dispatch(clearFilters());
  }, [dispatch]);

  // Set selected rating
  const selectRating = useCallback((rating: any) => {
    dispatch(setSelectedRating(rating));
  }, [dispatch]);

  // Clear error
  const clearRatingsError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Auto-fetch ratings on mount
  useEffect(() => {
    if (ratings.length === 0 && !isLoading) {
      // Call dispatch directly instead of using getRatings to prevent infinite loop
      dispatch(fetchRatings({}));
    }
  }, [ratings.length, isLoading, dispatch]); // Remove getRatings dependency

  return {
    // State
    ratings,
    filteredRatings,
    selectedRating,
    filters,
    stats,
    isLoading,
    error,
    pagination,

    // Actions
    getRatings,
    getRatingById,
    createNewRating,
    updateExistingRating,
    deleteExistingRating,
    getRatingStats,
    getTopUsers,
    getDonationRatings,
    applyFilters,
    resetFilters,
    selectRating,
    clearRatingsError,
  };
};

export default useRatings;