import { useState, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import userService, {
  UserAnalytics,
  DonationFilters,
  ClaimFilters,
  UpdateProfileData,
} from '../services/userService';
import { setUser } from '../redux/slices/authSlice';
import { AppDispatch, RootState } from '../redux/store';

export const useProfile = () => {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);
  
  // State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [donations, setDonations] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [donationsPagination, setDonationsPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [claimsPagination, setClaimsPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Fetch user profile
  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const profile = await userService.getProfile();
      dispatch(setUser(profile));
      return profile;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch profile';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Fetch user analytics
  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { user: updatedUser, analytics: userAnalytics } = await userService.getAnalytics();
      dispatch(setUser(updatedUser));
      setAnalytics(userAnalytics);
      return userAnalytics;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Fetch user donations
  const fetchDonations = useCallback(async (filters?: DonationFilters) => {
    setLoading(true);
    setError(null);
    try {
      const { donations: userDonations, pagination } = await userService.getDonations(filters);
      setDonations(userDonations);
      setDonationsPagination(pagination);
      return { donations: userDonations, pagination };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch donations';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch user claims
  const fetchClaims = useCallback(async (filters?: ClaimFilters) => {
    setLoading(true);
    setError(null);
    try {
      const { claims: userClaims, pagination } = await userService.getClaims(filters);
      setClaims(userClaims);
      setClaimsPagination(pagination);
      return { claims: userClaims, pagination };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch claims';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update profile
  const updateProfile = useCallback(async (data: UpdateProfileData) => {
    setLoading(true);
    setError(null);
    try {
      const updatedProfile = await userService.updateProfile(data);
      dispatch(setUser(updatedProfile));
      return updatedProfile;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update profile';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Upload avatar
  const uploadAvatar = useCallback(async (imageUri: string) => {
    setLoading(true);
    setError(null);
    try {
      const { avatarUrl } = await userService.uploadAvatar(imageUri);
      // Update user with new avatar
      if (user) {
        const updatedUser = { ...user, profilePhoto: avatarUrl };
        dispatch(setUser(updatedUser));
      }
      return avatarUrl;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to upload avatar';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [dispatch, user]);

  // Load more donations
  const loadMoreDonations = useCallback(async (filters?: DonationFilters) => {
    if (donationsPagination.page >= donationsPagination.totalPages) return;
    
    setLoading(true);
    setError(null);
    try {
      const nextPage = donationsPagination.page + 1;
      const { donations: newDonations, pagination } = await userService.getDonations({
        ...filters,
        page: nextPage,
      });
      setDonations(prev => [...prev, ...newDonations]);
      setDonationsPagination(pagination);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to load more donations';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [donationsPagination.page, donationsPagination.totalPages]);

  // Load more claims
  const loadMoreClaims = useCallback(async (filters?: ClaimFilters) => {
    if (claimsPagination.page >= claimsPagination.totalPages) return;
    
    setLoading(true);
    setError(null);
    try {
      const nextPage = claimsPagination.page + 1;
      const { claims: newClaims, pagination } = await userService.getClaims({
        ...filters,
        page: nextPage,
      });
      setClaims(prev => [...prev, ...newClaims]);
      setClaimsPagination(pagination);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to load more claims';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [claimsPagination.page, claimsPagination.totalPages]);

  // Refresh all data
  const refreshData = useCallback(async () => {
    try {
      await Promise.all([
        fetchProfile(),
        fetchAnalytics(),
        fetchDonations(),
        fetchClaims(),
      ]);
    } catch (error) {
      console.error('Error refreshing data:', error);
    }
  }, [fetchProfile, fetchAnalytics, fetchDonations, fetchClaims]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Load initial data
  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [user, refreshData]);

  return {
    // State
    user,
    loading,
    error,
    analytics,
    donations,
    claims,
    donationsPagination,
    claimsPagination,

    // Actions
    fetchProfile,
    fetchAnalytics,
    fetchDonations,
    fetchClaims,
    updateProfile,
    uploadAvatar,
    loadMoreDonations,
    loadMoreClaims,
    refreshData,
    clearError,
  };
}; 