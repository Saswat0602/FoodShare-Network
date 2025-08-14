import { useState, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import userService from '../services/userService';
import {
  UserAnalytics,
  DonationFilters,
  ClaimFilters,
  UpdateProfileData,
  Achievement,
  Badge,
  Streak,
  ImpactStat,
  UserPreferences,
  DietaryPreference,
  SocialConnection,
} from '../types/user';
import { setUser } from '../redux/slices/authSlice';
import { AppDispatch, RootState } from '../redux/store';

export const useProfile = () => {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);

  // Basic profile state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Analytics state
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);

  // Donations and claims state
  const [donations, setDonations] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [donationsPagination, setDonationsPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  const [claimsPagination, setClaimsPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  // NEW: Achievements, badges, and streaks state
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [streaks, setStreaks] = useState<Streak[]>([]);

  // NEW: Social connections state
  const [followers, setFollowers] = useState<SocialConnection[]>([]);
  const [following, setFollowing] = useState<SocialConnection[]>([]);

  // NEW: Preferences state
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [dietaryPreferences, setDietaryPreferences] = useState<DietaryPreference[]>([]);

  // NEW: Impact stats state
  const [impactStats, setImpactStats] = useState<ImpactStat[]>([]);

  // Fetch profile data
  const fetchProfile = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const profileData = await userService.getProfile();
      // Update Redux user with fresh data
      dispatch(setUser(profileData as any));
    } catch (err: any) {
      setError(err.message || 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  }, [user, dispatch]);

  // Fetch analytics
  const fetchAnalytics = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const analyticsData = await userService.getUserAnalytics();
      setAnalytics(analyticsData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch donations
  const fetchDonations = useCallback(async (filters?: DonationFilters) => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const result = await userService.getUserDonations(filters);
      setDonations(result.donations);
      setDonationsPagination(result.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch donations');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch claims
  const fetchClaims = useCallback(async (filters?: ClaimFilters) => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const result = await userService.getUserClaims(filters);
      setClaims(result.claims);
      setClaimsPagination(result.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch claims');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // NEW: Fetch achievements
  const fetchAchievements = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const achievementsData = await userService.getUserAchievements();
      setAchievements(achievementsData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch achievements');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // NEW: Fetch badges
  const fetchBadges = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const badgesData = await userService.getUserBadges();
      setBadges(badgesData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch badges');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // NEW: Fetch streaks
  const fetchStreaks = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const streaksData = await userService.getUserStreaks();
      setStreaks(streaksData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch streaks');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // NEW: Fetch social connections
  const fetchSocialConnections = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const [followersData, followingData] = await Promise.all([
        userService.getFollowers(),
        userService.getFollowing()
      ]);
      setFollowers(followersData);
      setFollowing(followingData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch social connections');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // NEW: Fetch preferences
  const fetchPreferences = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const [preferencesData, dietaryData] = await Promise.all([
        userService.getUserPreferences(),
        userService.getDietaryPreferences()
      ]);
      setPreferences(preferencesData);
      setDietaryPreferences(dietaryData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch preferences');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // NEW: Fetch impact stats
  const fetchImpactStats = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const impactStatsData = await userService.getImpactStats();
      setImpactStats(impactStatsData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch impact stats');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Update profile
  const updateProfile = useCallback(async (data: UpdateProfileData) => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const updatedProfile = await userService.updateProfile(data);
      dispatch(setUser(updatedProfile));
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [dispatch, user]);

  // Load more donations
  const loadMoreDonations = useCallback(async (filters?: DonationFilters) => {
    if (!user || donationsPagination.page >= donationsPagination.totalPages) return;
    
    try {
      setLoading(true);
      setError(null);
      const nextPage = donationsPagination.page + 1;
      const result = await userService.getUserDonations({
        ...filters,
        page: nextPage
      });
      setDonations(prev => [...prev, ...result.donations]);
      setDonationsPagination(result.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to load more donations');
    } finally {
      setLoading(false);
    }
  }, [user, donationsPagination.page, donationsPagination.totalPages]);

  // Load more claims
  const loadMoreClaims = useCallback(async (filters?: ClaimFilters) => {
    if (!user || claimsPagination.page >= claimsPagination.totalPages) return;
    
    try {
      setLoading(true);
      setError(null);
      const nextPage = claimsPagination.page + 1;
      const result = await userService.getUserClaims({
        ...filters,
        page: nextPage
      });
      setClaims(prev => [...prev, ...result.claims]);
      setClaimsPagination(result.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to load more claims');
    } finally {
      setLoading(false);
    }
  }, [user, claimsPagination.page, claimsPagination.totalPages]);

  // Refresh all data
  const refreshData = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      await Promise.all([
        fetchProfile(),
        fetchAnalytics(),
        fetchDonations(),
        fetchClaims(),
        fetchAchievements(),
        fetchBadges(),
        fetchStreaks(),
        fetchSocialConnections(),
        fetchPreferences(),
        fetchImpactStats()
      ]);
    } catch (err: any) {
      setError(err.message || 'Failed to refresh data');
    } finally {
      setLoading(false);
    }
  }, [user, fetchProfile, fetchAnalytics, fetchDonations, fetchClaims, fetchAchievements, fetchBadges, fetchStreaks, fetchSocialConnections, fetchPreferences, fetchImpactStats]);

  // Load initial data
  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [user, refreshData]);

  return {
    // State
    profile: user?.profile,
    analytics,
    donations,
    claims,
    achievements,
    badges,
    streaks,
    followers,
    following,
    preferences,
    dietaryPreferences,
    impactStats,
    loading,
    error,
    donationsPagination,
    claimsPagination,

    // Actions
    fetchProfile,
    fetchAnalytics,
    fetchDonations,
    fetchClaims,
    fetchAchievements,
    fetchBadges,
    fetchStreaks,
    fetchSocialConnections,
    fetchPreferences,
    fetchImpactStats,
    updateProfile,
    loadMoreDonations,
    loadMoreClaims,
    refreshData,
  };
}; 