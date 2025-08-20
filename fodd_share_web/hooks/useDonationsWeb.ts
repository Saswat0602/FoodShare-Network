import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import donationsService from '../services/donationsService';
import {
  fetchDonations,
  createDonation,
  updateDonation,
  deleteDonation,
  fetchDonationById,
  searchDonations,
  clearError,
} from '../redux/slices/donationsSlice';
import {
  CreateDonationData,
  UpdateDonationData,
  DonationFilters,
} from '../types/donations';

export const useDonationsWeb = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { donations, selectedDonation, isLoading, error } = useSelector(
    (state: RootState) => state.donations
  );

  // Fetch all donations
  const fetchAllDonations = useCallback(
    async (filters?: DonationFilters) => {
      return dispatch(fetchDonations(filters || {}));
    },
    [dispatch]
  );

  // Create donation
  const createNewDonation = useCallback(
    async (donationData: CreateDonationData) => {
      return dispatch(createDonation(donationData));
    },
    [dispatch]
  );

  // Get donation by ID
  const getDonation = useCallback(
    async (id: string) => {
      return dispatch(fetchDonationById(id));
    },
    [dispatch]
  );

  // Update donation
  const updateDonationById = useCallback(
    async (id: string, updateData: Omit<UpdateDonationData, 'id'>) => {
      return dispatch(updateDonation({ id, donationData: { ...updateData, id } }));
    },
    [dispatch]
  );

  // Delete donation
  const deleteDonationById = useCallback(
    async (id: string) => {
      return dispatch(deleteDonation(id));
    },
    [dispatch]
  );

  // Search donations
  const searchDonationsByQuery = useCallback(
    async (searchParams: string) => {
      return dispatch(searchDonations({ search: searchParams }));
    },
    [dispatch]
  );

  // Get user's donations
  const getMyDonations = useCallback(
    async (filters: {
      page?: number;
      limit?: number;
      status?: string;
    } = {}) => {
      return dispatch(fetchDonations(filters));
    },
    [dispatch]
  );

  // Upload donation images
  const uploadImages = useCallback(
    async (donationId: string, images: string[]) => {
      try {
        return await donationsService.uploadDonationImages(donationId, images);
      } catch (error: any) {
        console.error('Error uploading donation images:', error);
        throw error;
      }
    },
    []
  );

  // Get nearby donations (service call only)
  const getNearbyDonations = useCallback(
    async (
      latitude: number,
      longitude: number,
      radius: number = 10,
      filters: DonationFilters = {}
    ) => {
      try {
        return await donationsService.getNearbyDonations(latitude, longitude, radius, filters);
      } catch (error: any) {
        console.error('Error getting nearby donations:', error);
        throw error;
      }
    },
    []
  );

  // Get donation stats (service call only)
  const getDonationStats = useCallback(async () => {
    try {
      return await donationsService.getDonationStats();
    } catch (error: any) {
      console.error('Error getting donation stats:', error);
      throw error;
    }
  }, []);

  // Get donation trends (service call only)
  const getDonationTrends = useCallback(
    async (timeframe: 'week' | 'month' | 'year' = 'month') => {
      try {
        return await donationsService.getDonationTrends(timeframe);
      } catch (error: any) {
        console.error('Error getting donation trends:', error);
        throw error;
      }
    },
    []
  );

  // Clear error
  const clearDonationError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    // State
    donations,
    currentDonation: selectedDonation,
    isLoading,
    error,
    loading: isLoading, // Alias for backward compatibility

    // Redux actions
    fetchDonations: fetchAllDonations,
    createDonation: createNewDonation,
    getDonationById: getDonation,
    updateDonation: updateDonationById,
    deleteDonation: deleteDonationById,
    searchDonations: searchDonationsByQuery,
    getUserDonations: getMyDonations,
    uploadDonationImages: uploadImages,

    // Service calls
    getNearbyDonations,
    getDonationStats,
    getDonationTrends,

    // Utility actions
    clearError: clearDonationError,
  };
}; 