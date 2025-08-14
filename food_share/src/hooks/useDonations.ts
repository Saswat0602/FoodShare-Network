import { useState, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import donationsService, {
  Donation,
  DonationsResponse,
  DonationFilters,
  CreateDonationData,
  UpdateDonationData,
  DonationStats,
  SmartMatchPreferences,
} from '../services/donationsService';
import { RootState } from '../redux/store';

export const useDonations = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [currentDonation, setCurrentDonation] = useState<Donation | null>(null);
  const [stats, setStats] = useState<DonationStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  // Get all donations
  const getDonations = useCallback(async (filters: DonationFilters = {}): Promise<Donation[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.getDonations(filters);
      setDonations(response.donations);
      setPagination(response.pagination);
      return response.donations;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get donations';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get nearby donations
  const getNearbyDonations = useCallback(async (
    latitude: number,
    longitude: number,
    radius: number = 10,
    filters: DonationFilters = {}
  ): Promise<Donation[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.getNearbyDonations(latitude, longitude, radius, filters);
      setDonations(response.donations);
      setPagination(response.pagination);
      return response.donations;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get nearby donations';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get donation by ID
  const getDonationById = useCallback(async (id: string): Promise<Donation> => {
    setLoading(true);
    setError(null);
    try {
      const donation = await donationsService.getDonationById(id);
      setCurrentDonation(donation);
      return donation;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get donation';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create donation
  const createDonation = useCallback(async (donationData: CreateDonationData): Promise<Donation> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const donation = await donationsService.createDonation(donationData);
      // Add to current donations list
      setDonations(prev => [donation, ...prev]);
      return donation;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to create donation';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Update donation
  const updateDonation = useCallback(async (id: string, donationData: UpdateDonationData): Promise<Donation> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedDonation = await donationsService.updateDonation(id, donationData);
      
      // Update in current donations list
      setDonations(prev => 
        prev.map(donation => 
          donation.id === id ? updatedDonation : donation
        )
      );
      
      // Update current donation if it's the one being updated
      if (currentDonation?.id === id) {
        setCurrentDonation(updatedDonation);
      }
      
      return updatedDonation;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update donation';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id, currentDonation?.id]);

  // Delete donation
  const deleteDonation = useCallback(async (id: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await donationsService.deleteDonation(id);
      
      // Remove from current donations list
      setDonations(prev => prev.filter(donation => donation.id !== id));
      
      // Clear current donation if it's the one being deleted
      if (currentDonation?.id === id) {
        setCurrentDonation(null);
      }
      
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to delete donation';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id, currentDonation?.id]);

  // Get user's donations
  const getMyDonations = useCallback(async (filters: {
    page?: number;
    limit?: number;
    status?: string;
  } = {}): Promise<Donation[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.getMyDonations(filters);
      setDonations(response.donations);
      setPagination(response.pagination);
      return response.donations;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get my donations';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get donation statistics
  const getDonationStats = useCallback(async (): Promise<DonationStats> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const donationStats = await donationsService.getDonationStats();
      setStats(donationStats);
      return donationStats;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get donation stats';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Search donations
  const searchDonations = useCallback(async (query: string, filters: DonationFilters = {}): Promise<Donation[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.searchDonations(query, filters);
      setDonations(response.donations);
      setPagination(response.pagination);
      return response.donations;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to search donations';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get smart matches
  const getSmartMatches = useCallback(async (preferences: SmartMatchPreferences = {}): Promise<Donation[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const response = await donationsService.getSmartMatches(preferences);
      setDonations(response.donations);
      setPagination(response.pagination);
      return response.donations;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get smart matches';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Upload donation images
  const uploadDonationImages = useCallback(async (donationId: string, images: string[]): Promise<{ images: string[] }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await donationsService.uploadDonationImages(donationId, images);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to upload images';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get donation trends
  const getDonationTrends = useCallback(async (timeRange: string = '30d'): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      const trends = await donationsService.getDonationTrends(timeRange);
      return trends;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get donation trends';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Load initial data
  useEffect(() => {
    if (user?.id) {
      getDonationStats();
    }
  }, [user?.id, getDonationStats]);

  return {
    // Data
    donations,
    currentDonation,
    stats,
    pagination,
    
    // Actions
    getDonations,
    getNearbyDonations,
    getDonationById,
    createDonation,
    updateDonation,
    deleteDonation,
    getMyDonations,
    getDonationStats,
    searchDonations,
    getSmartMatches,
    uploadDonationImages,
    getDonationTrends,
    
    // State
    loading,
    error,
    clearError: () => setError(null),
  };
}; 