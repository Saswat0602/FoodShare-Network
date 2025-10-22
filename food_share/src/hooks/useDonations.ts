import { useCallback, useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { DonationFilters, CreateDonationData, UpdateDonationData, Donation } from '../types/donations';
import donationsService from '../services/donationsService';
import { logger } from '../utils/logger';

export const useDonations = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  
  // Local state for donations data
  const [donations, setDonations] = useState<Donation[]>([]);
  const [myDonations, setMyDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLoading = loading;

  // Fetch donations using service
  const getDonations = useCallback(async (filters: DonationFilters = {}) => {
    try {
      // Fetching donations
      setLoading(true);
      setError(null);
      
      const response = await donationsService.getDonations(filters);
      setDonations(response.donations);
      
      // Donations fetched successfully
      return response.donations;
    } catch (err: any) {
      logger.error('useDonations: Error fetching donations:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to fetch donations';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const getNearbyDonations = useCallback(async (latitude: number, longitude: number, radius: number = 10, filters: DonationFilters = {}) => {
    try {
      // Fetching nearby donations
      setLoading(true);
      setError(null);
      
      const response = await donationsService.getNearbyDonations(latitude, longitude, radius, filters);
      setDonations(response.donations);
      
      // Nearby donations fetched successfully
      return response.donations;
    } catch (err: any) {
      logger.error('useDonations: Error fetching nearby donations:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to fetch nearby donations';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const getDonationById = useCallback(async (id: string) => {
    try {
      const donation = await donationsService.getDonationById(id);
      return donation;
    } catch (err: any) {
      logger.error('useDonations: Error fetching donation by ID:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to fetch donation';
      throw new Error(errorMessage);
    }
  }, []);

  const createDonation = useCallback(async (donationData: CreateDonationData) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    try {
      setLoading(true);
      setError(null);
      
      const donation = await donationsService.createDonation(donationData);
      return donation;
    } catch (err: any) {
      logger.error('useDonations: Error creating donation:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to create donation';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const updateDonation = useCallback(async (id: string, donationData: UpdateDonationData) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    try {
      setLoading(true);
      setError(null);
      
      const donation = await donationsService.updateDonation(id, donationData);
      return donation;
    } catch (err: any) {
      logger.error('useDonations: Error updating donation:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to update donation';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const deleteDonation = useCallback(async (id: string) => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await donationsService.deleteDonation(id);
      return result;
    } catch (err: any) {
      logger.error('useDonations: Error deleting donation:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to delete donation';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const getMyDonations = useCallback(async (filters: DonationFilters = {}) => {
    try {
      // Fetching my donations
      setLoading(true);
      setError(null);
      
      const response = await donationsService.getUserDonations(filters);
      setMyDonations(response.donations);
      
      // My donations fetched successfully
      return response.donations;
    } catch (err: any) {
      logger.error('useDonations: Error fetching my donations:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to fetch my donations';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const searchDonations = useCallback(async (query: string, filters: DonationFilters = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await donationsService.searchDonations(query, filters);
      setDonations(response.donations);
      return response.donations;
    } catch (err: any) {
      logger.error('useDonations: Error searching donations:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to search donations';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Additional service methods
  const getDonationStats = useCallback(async () => {
    try {
      const stats = await donationsService.getDonationStats();
      return stats;
    } catch (err: any) {
      logger.error('useDonations: Error fetching donation stats:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to fetch donation stats';
      throw new Error(errorMessage);
    }
  }, []);

  const getDonationTrends = useCallback(async (timeRange: string = '30d') => {
    try {
      const trends = await donationsService.getDonationTrends(timeRange);
      return trends;
    } catch (err: any) {
      logger.error('useDonations: Error fetching donation trends:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to fetch donation trends';
      throw new Error(errorMessage);
    }
  }, []);

  const getSmartMatches = useCallback(async (userType: string, preferences: Record<string, unknown> = {}) => {
    try {
      const matches = await donationsService.getSmartMatches(userType, preferences);
      return matches;
    } catch (err: any) {
      logger.error('useDonations: Error fetching smart matches:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to fetch smart matches';
      throw new Error(errorMessage);
    }
  }, []);

  const uploadDonationImages = useCallback(async (donationId: string, images: string[]) => {
    try {
      const result = await donationsService.uploadDonationImages(donationId, images);
      return result;
    } catch (err: any) {
      logger.error('useDonations: Error uploading donation images:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to upload donation images';
      throw new Error(errorMessage);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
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
    error,
    clearError,
  };
}; 