import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import {
  useGetDonationsQuery,
  useGetDonationByIdQuery,
  useCreateDonationMutation,
  useUpdateDonationMutation,
  useDeleteDonationMutation,
  useGetMyDonationsQuery,
  useSearchDonationsQuery,
} from '../redux/services/api';
import { RootState } from '../redux/store';

export const useDonations = () => {
  const user = useSelector((state: RootState) => state.auth.user);

  // RTK Query hooks - Allow auto-fetching to prevent refetch errors
  const { data: donations = [], isLoading: isDonationsLoading, error: donationsError, refetch: refetchDonations } = useGetDonationsQuery(undefined);
  const [createDonationMutation, { isLoading: isCreatingDonation }] = useCreateDonationMutation();
  const [updateDonationMutation, { isLoading: isUpdatingDonation }] = useUpdateDonationMutation();
  const [deleteDonationMutation, { isLoading: isDeletingDonation }] = useDeleteDonationMutation();
  const { data: myDonations = [], isLoading: isMyDonationsLoading, error: myDonationsError, refetch: refetchMyDonations } = useGetMyDonationsQuery(undefined);
  const { data: searchResults = [], isLoading: isSearchingDonations } = useSearchDonationsQuery({ q: '', ...{} });

  const isLoading = isDonationsLoading || isCreatingDonation || isUpdatingDonation || isDeletingDonation || isMyDonationsLoading || isSearchingDonations;
  const error = donationsError || myDonationsError;

  // Wrapper functions for backward compatibility
  const getDonations = useCallback(async (filters: any = {}) => {
    try {
      await refetchDonations();
    } catch (error) {
      console.error('Error refetching donations:', error);
    }
    return donations;
  }, [donations, refetchDonations]);

  const getNearbyDonations = useCallback(async (latitude: number, longitude: number, radius: number = 10, filters: any = {}) => {
    // Not implemented in RTK Query yet; return current donations
    return donations;
  }, [donations]);

  const getDonationById = useCallback(async (id: string) => {
    // This would need a separate query hook for individual donations
    return null;
  }, []);

  const createDonation = useCallback(async (donationData: any) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    try {
      const donation = await createDonationMutation(donationData).unwrap();
      return donation;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to create donation';
      throw new Error(errorMessage);
    }
  }, [user?.id, createDonationMutation]);

  const updateDonation = useCallback(async (id: string, donationData: any) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    try {
      const donation = await updateDonationMutation({ id, data: donationData }).unwrap();
      return donation;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update donation';
      throw new Error(errorMessage);
    }
  }, [user?.id, updateDonationMutation]);

  const deleteDonation = useCallback(async (id: string) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    try {
      await deleteDonationMutation(id).unwrap();
      return { message: 'Donation deleted successfully' };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to delete donation';
      throw new Error(errorMessage);
    }
  }, [user?.id, deleteDonationMutation]);

  const getMyDonations = useCallback(async (filters: any = {}) => {
    try {
      await refetchMyDonations();
    } catch (error) {
      console.error('Error refetching my donations:', error);
    }
    return myDonations;
  }, [myDonations, refetchMyDonations]);

  const searchDonations = useCallback(async (query: string, filters: any = {}) => {
    // This would need a separate query hook for search
    return donations;
  }, [donations]);

  // Stub functions for methods not yet implemented in RTK Query
  const getDonationStats = useCallback(async () => {
    return null;
  }, []);

  const getDonationTrends = useCallback(async (timeRange: string = '30d') => {
    return null;
  }, []);

  const getSmartMatches = useCallback(async (preferences: any) => {
    return [];
  }, []);

  const uploadDonationImages = useCallback(async (donationId: string, images: string[]) => {
    return { message: 'Image upload not yet implemented in RTK Query' };
  }, []);

  return {
    // Data
    donations,
    myDonations,
    
    // Actions
    getDonations,
    getNearbyDonations,
    getDonationById,
    createDonation,
    updateDonation,
    deleteDonation,
    getMyDonations,
    searchDonations,
    getDonationStats,
    getDonationTrends,
    getSmartMatches,
    uploadDonationImages,
    
    // State
    loading: isLoading,
    error: error ? (error as any)?.data?.message || 'An error occurred' : null,
    clearError: () => {}, // RTK Query handles error clearing automatically
  };
}; 