import { useState, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import userService, { 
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
  SocialConnection
} from '../services/userService';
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
  const [dietaryPreferences, setDietaryPreferences] = useState<DietaryPreference | null>(null);

  // NEW: Impact stats state
  const [impactStats, setImpactStats] = useState<ImpactStat[]>([]);

  // Fetch profile data
  const fetchProfile = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const profileData = await userService.getProfile();
      // Don't dispatch to Redux to prevent infinite loop
      // dispatch(setUser(profileData));
      // Just update local state if needed
      console.log('Profile data fetched:', profileData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  }, [user]); // Remove dispatch dependency

  // Fetch analytics
  const fetchAnalytics = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const { analytics: analyticsData } = await userService.getAnalytics();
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
      const { donations: donationsData, pagination } = await userService.getDonations(filters);
      setDonations(donationsData);
      setDonationsPagination(pagination);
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
      const { claims: claimsData, pagination } = await userService.getClaims(filters);
      setClaims(claimsData);
      setClaimsPagination(pagination);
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
      const achievementsData = await userService.getAchievements();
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
      const badgesData = await userService.getBadges();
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
      const streaksData = await userService.getStreaks();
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
        userService.getPreferences(),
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
  const fetchImpactStats = useCallback(async (days: number = 30) => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const impactStatsData = await userService.getImpactStats(days);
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

  // Upload avatar
  const uploadAvatar = useCallback(async (imageUri: string) => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const { avatarUrl } = await userService.uploadAvatar(imageUri);
      // Update user with new avatar
      const updatedUser = { 
        ...user, 
        profile: { 
          ...user.profile, 
          avatar: avatarUrl,
          id: user.profile?.id || user.id, // Ensure id is always defined
          userId: user.id, // Ensure userId is always defined
          firstName: user.profile?.firstName || user.fullName?.split(' ')[0] || 'User',
          lastName: user.profile?.lastName || user.fullName?.split(' ').slice(1).join(' ') || '',
          createdAt: user.profile?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        } 
      };
      dispatch(setUser(updatedUser));
      return avatarUrl;
    } catch (err: any) {
      setError(err.message || 'Failed to upload avatar');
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
      const { donations: newDonations, pagination } = await userService.getDonations({
        ...filters,
        page: nextPage
      });
      setDonations(prev => [...prev, ...newDonations]);
      setDonationsPagination(pagination);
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
      const { claims: newClaims, pagination } = await userService.getClaims({
        ...filters,
        page: nextPage
      });
      setClaims(prev => [...prev, ...newClaims]);
      setClaimsPagination(pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to load more claims');
    } finally {
      setLoading(false);
    }
  }, [user, claimsPagination.page, claimsPagination.totalPages]);

  // NEW: Social connection actions
  const followUser = useCallback(async (userId: string) => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      await userService.followUser(userId);
      // Refresh following list
      const followingData = await userService.getFollowing();
      setFollowing(followingData);
    } catch (err: any) {
      setError(err.message || 'Failed to follow user');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const unfollowUser = useCallback(async (userId: string) => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      await userService.unfollowUser(userId);
      // Refresh following list
      const followingData = await userService.getFollowing();
      setFollowing(followingData);
    } catch (err: any) {
      setError(err.message || 'Failed to unfollow user');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // NEW: Update preferences
  const updatePreferences = useCallback(async (newPreferences: Partial<UserPreferences>) => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const updatedPreferences = await userService.updatePreferences(newPreferences);
      setPreferences(updatedPreferences);
    } catch (err: any) {
      setError(err.message || 'Failed to update preferences');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // NEW: Update dietary preferences
  const updateDietaryPreferences = useCallback(async (newPreferences: Partial<DietaryPreference>) => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const updatedPreferences = await userService.updateDietaryPreferences(newPreferences);
      setDietaryPreferences(updatedPreferences);
    } catch (err: any) {
      setError(err.message || 'Failed to update dietary preferences');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // NEW: Add impact stat
  const addImpactStat = useCallback(async (impactData: {
    donationsMade?: number;
    donationsReceived?: number;
    claimsMade?: number;
    claimsReceived?: number;
    volunteerHours?: number;
    carbonSaved?: number;
    moneySaved?: number;
    peopleHelped?: number;
  }) => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const newImpactStat = await userService.addImpactStat(impactData);
      setImpactStats(prev => [newImpactStat, ...prev]);
    } catch (err: any) {
      setError(err.message || 'Failed to add impact stat');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user]);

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
  }, [user]); // Remove all the function dependencies to prevent infinite loop

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Initialize data on mount - only run once when user changes
  useEffect(() => {
    if (user) {
      // Call individual functions instead of refreshData to avoid dependency issues
      fetchProfile();
      fetchAnalytics();
      fetchDonations();
      fetchClaims();
      fetchAchievements();
      fetchBadges();
      fetchStreaks();
      fetchSocialConnections();
      fetchPreferences();
      fetchImpactStats();
    }
  }, [user]); // Only depend on user, not on any functions

  return {
    // Basic state
    user,
    loading,
    error,
    
    // Analytics
    analytics,
    
    // Donations and claims
    donations,
    claims,
    donationsPagination,
    claimsPagination,
    
    // NEW: Achievements, badges, and streaks
    achievements,
    badges,
    streaks,
    
    // NEW: Social connections
    followers,
    following,
    
    // NEW: Preferences
    preferences,
    dietaryPreferences,
    
    // NEW: Impact stats
    impactStats,
    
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
    uploadAvatar,
    loadMoreDonations,
    loadMoreClaims,
    followUser,
    unfollowUser,
    updatePreferences,
    updateDietaryPreferences,
    addImpactStat,
    refreshData,
    clearError
  };
}; 