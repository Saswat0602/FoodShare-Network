import { useState, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import analyticsService, {
  AnalyticsOverview,
  UserAnalytics,
  DonationAnalytics,
  ClaimAnalytics,
  RatingAnalytics,
  GeographicAnalytics,
  PerformanceAnalytics,
  PersonalAnalytics,
  PersonalImpact,
  PersonalTrends,
  PersonalAchievements,
} from '../services/analyticsService';
import { RootState } from '../redux/store';

export const useAnalytics = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [userAnalytics, setUserAnalytics] = useState<UserAnalytics | null>(null);
  const [donationAnalytics, setDonationAnalytics] = useState<DonationAnalytics | null>(null);
  const [claimAnalytics, setClaimAnalytics] = useState<ClaimAnalytics | null>(null);
  const [ratingAnalytics, setRatingAnalytics] = useState<RatingAnalytics | null>(null);
  const [geographicAnalytics, setGeographicAnalytics] = useState<GeographicAnalytics | null>(null);
  const [performanceAnalytics, setPerformanceAnalytics] = useState<PerformanceAnalytics | null>(null);
  const [personalAnalytics, setPersonalAnalytics] = useState<PersonalAnalytics | null>(null);
  const [personalImpact, setPersonalImpact] = useState<PersonalImpact | null>(null);
  const [personalTrends, setPersonalTrends] = useState<PersonalTrends | null>(null);
  const [personalAchievements, setPersonalAchievements] = useState<PersonalAchievements | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get analytics overview
  const getOverview = useCallback(async (): Promise<AnalyticsOverview> => {
    setLoading(true);
    setError(null);
    try {
      const analyticsOverview = await analyticsService.getOverview();
      setOverview(analyticsOverview);
      return analyticsOverview;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get analytics overview';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user analytics
  const getUserAnalytics = useCallback(async (): Promise<UserAnalytics> => {
    setLoading(true);
    setError(null);
    try {
      const analytics = await analyticsService.getUserAnalytics();
      setUserAnalytics(analytics);
      return analytics;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get user analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get donation analytics
  const getDonationAnalytics = useCallback(async (): Promise<DonationAnalytics> => {
    setLoading(true);
    setError(null);
    try {
      const analytics = await analyticsService.getDonationAnalytics();
      setDonationAnalytics(analytics);
      return analytics;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get donation analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get claim analytics
  const getClaimAnalytics = useCallback(async (): Promise<ClaimAnalytics> => {
    setLoading(true);
    setError(null);
    try {
      const analytics = await analyticsService.getClaimAnalytics();
      setClaimAnalytics(analytics);
      return analytics;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get claim analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get rating analytics
  const getRatingAnalytics = useCallback(async (): Promise<RatingAnalytics> => {
    setLoading(true);
    setError(null);
    try {
      const analytics = await analyticsService.getRatingAnalytics();
      setRatingAnalytics(analytics);
      return analytics;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get rating analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get geographic analytics
  const getGeographicAnalytics = useCallback(async (): Promise<GeographicAnalytics> => {
    setLoading(true);
    setError(null);
    try {
      const analytics = await analyticsService.getGeographicAnalytics();
      setGeographicAnalytics(analytics);
      return analytics;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get geographic analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get performance analytics
  const getPerformanceAnalytics = useCallback(async (): Promise<PerformanceAnalytics> => {
    setLoading(true);
    setError(null);
    try {
      const analytics = await analyticsService.getPerformanceAnalytics();
      setPerformanceAnalytics(analytics);
      return analytics;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get performance analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get personal analytics
  const getPersonalAnalytics = useCallback(async (): Promise<PersonalAnalytics> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const analytics = await analyticsService.getPersonalAnalytics();
      setPersonalAnalytics(analytics);
      return analytics;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get personal analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get personal impact
  const getPersonalImpact = useCallback(async (): Promise<PersonalImpact> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const impact = await analyticsService.getPersonalImpact();
      setPersonalImpact(impact);
      return impact;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get personal impact';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get personal trends
  const getPersonalTrends = useCallback(async (): Promise<PersonalTrends> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const trends = await analyticsService.getPersonalTrends();
      setPersonalTrends(trends);
      return trends;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get personal trends';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get personal achievements
  const getPersonalAchievements = useCallback(async (): Promise<PersonalAchievements> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const achievements = await analyticsService.getPersonalAchievements();
      setPersonalAchievements(achievements);
      return achievements;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get personal achievements';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get all analytics
  const getAllAnalytics = useCallback(async (): Promise<{
    overview: AnalyticsOverview;
    users: UserAnalytics;
    donations: DonationAnalytics;
    claims: ClaimAnalytics;
    ratings: RatingAnalytics;
    geographic: GeographicAnalytics;
    performance: PerformanceAnalytics;
  }> => {
    setLoading(true);
    setError(null);
    try {
      const allAnalytics = await analyticsService.getAllAnalytics();
      setOverview(allAnalytics.overview);
      setUserAnalytics(allAnalytics.users);
      setDonationAnalytics(allAnalytics.donations);
      setClaimAnalytics(allAnalytics.claims);
      setRatingAnalytics(allAnalytics.ratings);
      setGeographicAnalytics(allAnalytics.geographic);
      setPerformanceAnalytics(allAnalytics.performance);
      return allAnalytics;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get all analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get all personal analytics
  const getAllPersonalAnalytics = useCallback(async (): Promise<{
    personal: PersonalAnalytics;
    impact: PersonalImpact;
    trends: PersonalTrends;
    achievements: PersonalAchievements;
  }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const allPersonalAnalytics = await analyticsService.getAllPersonalAnalytics();
      setPersonalAnalytics(allPersonalAnalytics.personal);
      setPersonalImpact(allPersonalAnalytics.impact);
      setPersonalTrends(allPersonalAnalytics.trends);
      setPersonalAchievements(allPersonalAnalytics.achievements);
      return allPersonalAnalytics;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get all personal analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Load initial data
  useEffect(() => {
    if (user?.id) {
      getPersonalAnalytics();
      getPersonalImpact();
      getPersonalTrends();
      getPersonalAchievements();
    }
  }, [user?.id, getPersonalAnalytics, getPersonalImpact, getPersonalTrends, getPersonalAchievements]);

  return {
    // Data
    overview,
    userAnalytics,
    donationAnalytics,
    claimAnalytics,
    ratingAnalytics,
    geographicAnalytics,
    performanceAnalytics,
    personalAnalytics,
    personalImpact,
    personalTrends,
    personalAchievements,
    
    // Actions
    getOverview,
    getUserAnalytics,
    getDonationAnalytics,
    getClaimAnalytics,
    getRatingAnalytics,
    getGeographicAnalytics,
    getPerformanceAnalytics,
    getPersonalAnalytics,
    getPersonalImpact,
    getPersonalTrends,
    getPersonalAchievements,
    getAllAnalytics,
    getAllPersonalAnalytics,
    
    // State
    loading,
    error,
    clearError: () => setError(null),
  };
}; 