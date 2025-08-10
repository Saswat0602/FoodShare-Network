import { useState, useCallback } from 'react';
import { analyticsService } from '../services/analyticsService';
import {
  AnalyticsOverview,
  UserAnalytics,
  DonationAnalytics,
  ClaimAnalytics,
  RatingAnalytics,
  GeographicAnalytics,
  PerformanceMetrics,
  PersonalAnalytics,
  CommunityAnalytics,
  AnalyticsFilters,
  AnalyticsSettings
} from '../types';

export const useAnalyticsWeb = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [userAnalytics, setUserAnalytics] = useState<UserAnalytics | null>(null);
  const [donationAnalytics, setDonationAnalytics] = useState<DonationAnalytics | null>(null);
  const [claimAnalytics, setClaimAnalytics] = useState<ClaimAnalytics | null>(null);
  const [ratingAnalytics, setRatingAnalytics] = useState<RatingAnalytics | null>(null);
  const [geographicAnalytics, setGeographicAnalytics] = useState<GeographicAnalytics | null>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics | null>(null);
  const [personalAnalytics, setPersonalAnalytics] = useState<PersonalAnalytics | null>(null);
  const [communityAnalytics, setCommunityAnalytics] = useState<CommunityAnalytics | null>(null);

  // Platform Analytics
  const fetchPlatformOverview = useCallback(async (days?: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getPlatformOverview(days);
      setOverview(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch platform overview';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUserAnalytics = useCallback(async (days?: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getUserAnalytics(days);
      setUserAnalytics(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch user analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDonationAnalytics = useCallback(async (days?: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getDonationAnalytics(days);
      setDonationAnalytics(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch donation analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchClaimAnalytics = useCallback(async (days?: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getClaimAnalytics(days);
      setClaimAnalytics(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch claim analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRatingAnalytics = useCallback(async (days?: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getRatingAnalytics(days);
      setRatingAnalytics(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch rating analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchGeographicAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getGeographicAnalytics();
      setGeographicAnalytics(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch geographic analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPerformanceMetrics = useCallback(async (days?: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getPerformanceMetrics(days);
      setPerformanceMetrics(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch performance metrics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Personal Analytics
  const fetchPersonalAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getPersonalAnalytics();
      setPersonalAnalytics(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch personal analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPersonalImpact = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getPersonalImpact();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch personal impact';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPersonalTrends = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getPersonalTrends();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch personal trends';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPersonalAchievements = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getPersonalAchievements();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch personal achievements';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPersonalStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getPersonalStats();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch personal stats';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchActivityHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getActivityHistory();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch activity history';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMonthlyReports = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getMonthlyReports();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch monthly reports';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Community Analytics
  const fetchCommunityAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getCommunityAnalytics();
      setCommunityAnalytics(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch community analytics';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCommunityOverview = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getCommunityOverview();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch community overview';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCommunityTrends = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getCommunityTrends();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch community trends';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTopContributors = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getTopContributors();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch top contributors';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCommunityEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getCommunityEvents();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch community events';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Reports
  const generateReport = useCallback(async (reportType: string, filters?: AnalyticsFilters) => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.generateReport(reportType, filters);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate report';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getReportHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getReportHistory();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch report history';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const downloadReport = useCallback(async (reportId: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.downloadReport(reportId);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to download report';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Real-time Analytics
  const fetchRealTimeStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getRealTimeStats();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch real-time stats';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLiveActivity = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getLiveActivity();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch live activity';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Settings
  const getAnalyticsSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.getAnalyticsSettings();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch analytics settings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateAnalyticsSettings = useCallback(async (settings: AnalyticsSettings) => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.updateAnalyticsSettings(settings);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update analytics settings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Data Export
  const exportAnalyticsData = useCallback(async (filters?: AnalyticsFilters) => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsService.exportAnalyticsData(filters);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to export analytics data';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    loading,
    error,
    overview,
    userAnalytics,
    donationAnalytics,
    claimAnalytics,
    ratingAnalytics,
    geographicAnalytics,
    performanceMetrics,
    personalAnalytics,
    communityAnalytics,

    // Platform Analytics
    fetchPlatformOverview,
    fetchUserAnalytics,
    fetchDonationAnalytics,
    fetchClaimAnalytics,
    fetchRatingAnalytics,
    fetchGeographicAnalytics,
    fetchPerformanceMetrics,

    // Personal Analytics
    fetchPersonalAnalytics,
    fetchPersonalImpact,
    fetchPersonalTrends,
    fetchPersonalAchievements,
    fetchPersonalStats,
    fetchActivityHistory,
    fetchMonthlyReports,

    // Community Analytics
    fetchCommunityAnalytics,
    fetchCommunityOverview,
    fetchCommunityTrends,
    fetchTopContributors,
    fetchCommunityEvents,

    // Reports
    generateReport,
    getReportHistory,
    downloadReport,

    // Real-time Analytics
    fetchRealTimeStats,
    fetchLiveActivity,

    // Settings
    getAnalyticsSettings,
    updateAnalyticsSettings,

    // Data Export
    exportAnalyticsData,

    // Utilities
    clearError,
  };
};
