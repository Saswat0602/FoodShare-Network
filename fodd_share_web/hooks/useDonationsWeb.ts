import { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { AppDispatch } from '../redux/store';
import donationsService from '../services/donationsService';
import { addDonation, updateDonationInState, removeDonation } from '../redux/slices/donationsSlice';
import { getErrorMessage } from '../utils/errorUtils';
import type { CreateDonationData, UpdateDonationData } from '../types/donations';

export const useDonationsWeb = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { donations, isLoading: storeLoading } = useSelector((state: RootState) => state.donations);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all donations
  const fetchDonations = useCallback(async (filters?: Record<string, unknown>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.getDonations(filters);
      // Redux store will be updated by the async thunk
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch donations.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Create donation
  const createDonation = useCallback(async (donationData: CreateDonationData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.createDonation(donationData);
      dispatch(addDonation(response.donation));
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to create donation.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Get donation by ID
  const getDonationById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.getDonationById(id);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch donation.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update donation
  const updateDonationById = useCallback(async (id: string, updateData: Omit<UpdateDonationData, 'id'>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.updateDonation(id, { ...updateData, id });
      dispatch(updateDonationInState({ ...response.donation, id }));
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to update donation.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Delete donation
  const deleteDonation = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await donationsService.deleteDonation(id);
      dispatch(removeDonation(id));
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to delete donation.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Search donations
  const searchDonations = useCallback(async (searchParams: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.searchDonations(searchParams);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to search donations.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user's donations
  const getUserDonations = useCallback(async (filters: {
    page?: number;
    limit?: number;
    status?: string;
  } = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.getMyDonations(filters);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch user donations.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Upload donation images
  const uploadDonationImages = useCallback(async (donationId: string, images: string[]) => {
    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.uploadDonationImages(donationId, images);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to upload images.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    donations,
    loading: loading || storeLoading,
    error,
    fetchDonations,
    createDonation,
    getDonationById,
    updateDonationById,
    deleteDonation,
    searchDonations,
    getUserDonations,
    uploadDonationImages,
    clearError: () => setError(null),
  };
}; 