import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import donationsService, { DonationsResponse, DonationStats } from '../services/donationsService';
import { Donation, DonationFilters } from '../types/donations';
import { RootState } from '../redux/store';

export const useDonations = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const fetchDonations = useCallback(async (filters: DonationFilters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response: DonationsResponse = await donationsService.getDonations(filters);
      setDonations(response.donations);
      setPagination(response.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch donations');
      console.error('Error fetching donations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchNearbyDonations = useCallback(async (
    latitude: number,
    longitude: number,
    radius: number = 10,
    filters: DonationFilters = {}
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response: DonationsResponse = await donationsService.getNearbyDonations(
        latitude,
        longitude,
        radius,
        filters
      );
      setDonations(response.donations);
      setPagination(response.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch nearby donations');
      console.error('Error fetching nearby donations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const getDonationById = useCallback(async (id: string): Promise<Donation | null> => {
    try {
      const response = await donationsService.getDonationById(id);
      return response.donation;
    } catch (err: any) {
      console.error('Error fetching donation by ID:', err);
      return null;
    }
  }, []);

  const createDonation = useCallback(async (donationData: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.createDonation(donationData);
      // Refresh the donations list
      await fetchDonations();
      return response.donation;
    } catch (err: any) {
      setError(err.message || 'Failed to create donation');
      console.error('Error creating donation:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchDonations]);

  const updateDonation = useCallback(async (id: string, donationData: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.updateDonation(id, donationData);
      // Update the donation in the list
      setDonations(prev => 
        prev.map(d => d.id === id ? response.donation : d)
      );
      return response.donation;
    } catch (err: any) {
      setError(err.message || 'Failed to update donation');
      console.error('Error updating donation:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteDonation = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await donationsService.deleteDonation(id);
      // Remove the donation from the list
      setDonations(prev => prev.filter(d => d.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete donation');
      console.error('Error deleting donation:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const searchDonations = useCallback(async (query: string, filters: DonationFilters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response: DonationsResponse = await donationsService.searchDonations(query, filters);
      setDonations(response.donations);
      setPagination(response.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to search donations');
      console.error('Error searching donations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const getDonationStats = useCallback(async (): Promise<DonationStats | null> => {
    try {
      return await donationsService.getDonationStats();
    } catch (err: any) {
      console.error('Error fetching donation stats:', err);
      return null;
    }
  }, []);

  // Load initial donations
  useEffect(() => {
    // Call fetchDonations directly without dependency to prevent infinite loop
    if (user) {
      donationsService.getDonations().then(response => {
        setDonations(response.donations);
        setPagination(response.pagination);
      }).catch(err => {
        setError(err.message || 'Failed to fetch donations');
        console.error('Error fetching donations:', err);
      });
    } else {
      // Clear donations when user is not available
      setDonations([]);
      setPagination({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
      });
    }
  }, [user]); // Only depend on user, not on fetchDonations

  return {
    donations,
    loading,
    error,
    pagination,
    fetchDonations,
    fetchNearbyDonations,
    getDonationById,
    createDonation,
    updateDonation,
    deleteDonation,
    searchDonations,
    getDonationStats,
    clearError: () => setError(null),
  };
}; 