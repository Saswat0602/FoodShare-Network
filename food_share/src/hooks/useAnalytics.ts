import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import {
  useGetAnalyticsOverviewQuery,
  useGetUserAnalyticsQuery,
  useGetDonationAnalyticsQuery,
  useGetClaimAnalyticsQuery,
  useGetGeographicAnalyticsQuery,
  useGetPerformanceAnalyticsQuery,
} from '../redux/services/api';
import { RootState } from '../redux/store';

export const useAnalytics = () => {
  const user = useSelector((state: RootState) => state.auth.user);

  // RTK Query hooks
  const { data: overview, isLoading: isOverviewLoading, error: overviewError, refetch: refetchOverview } = useGetAnalyticsOverviewQuery(undefined, {
  skip: true, // Don't auto-fetch
});
  const { data: userAnalytics, isLoading: isUserAnalyticsLoading, error: userAnalyticsError, refetch: refetchUserAnalytics } = useGetUserAnalyticsQuery();
  const { data: donationAnalytics, isLoading: isDonationAnalyticsLoading, error: donationAnalyticsError, refetch: refetchDonationAnalytics } = useGetDonationAnalyticsQuery(undefined, {
  skip: true, // Don't auto-fetch
});
  const { data: claimAnalytics, isLoading: isClaimAnalyticsLoading, error: claimAnalyticsError, refetch: refetchClaimAnalytics } = useGetClaimAnalyticsQuery(undefined, {
  skip: true, // Don't auto-fetch
});
  const { data: geographicAnalytics, isLoading: isGeographicAnalyticsLoading, error: geographicAnalyticsError, refetch: refetchGeographicAnalytics } = useGetGeographicAnalyticsQuery();
  const { data: performanceAnalytics, isLoading: isPerformanceAnalyticsLoading, error: performanceAnalyticsError, refetch: refetchPerformanceAnalytics } = useGetPerformanceAnalyticsQuery();

  const isLoading = isOverviewLoading || isUserAnalyticsLoading || isDonationAnalyticsLoading || isClaimAnalyticsLoading || isGeographicAnalyticsLoading || isPerformanceAnalyticsLoading;
  const error = overviewError || userAnalyticsError || donationAnalyticsError || claimAnalyticsError || geographicAnalyticsError || performanceAnalyticsError;

  // Wrapper functions for backward compatibility
  const getOverview = useCallback(async () => {
    await refetchOverview();
    return overview;
  }, [overview, refetchOverview]);

  const getUserAnalytics = useCallback(async () => {
    await refetchUserAnalytics();
    return userAnalytics;
  }, [userAnalytics, refetchUserAnalytics]);

  const getDonationAnalytics = useCallback(async () => {
    await refetchDonationAnalytics();
    return donationAnalytics;
  }, [donationAnalytics, refetchDonationAnalytics]);

  const getClaimAnalytics = useCallback(async () => {
    await refetchClaimAnalytics();
    return claimAnalytics;
  }, [claimAnalytics, refetchClaimAnalytics]);

  const getGeographicAnalytics = useCallback(async () => {
    await refetchGeographicAnalytics();
    return geographicAnalytics;
  }, [geographicAnalytics, refetchGeographicAnalytics]);

  const getPerformanceAnalytics = useCallback(async () => {
    await refetchPerformanceAnalytics();
    return performanceAnalytics;
  }, [performanceAnalytics, refetchPerformanceAnalytics]);

  // Stub functions for methods not yet implemented in RTK Query
  const getRatingAnalytics = useCallback(async () => {
    return null;
  }, []);

  const getPersonalAnalytics = useCallback(async () => {
    return null;
  }, []);

  const getPersonalImpact = useCallback(async () => {
    return null;
  }, []);

  const getPersonalTrends = useCallback(async () => {
    return null;
  }, []);

  const getPersonalAchievements = useCallback(async () => {
    return null;
  }, []);

  const generateAnalyticsReport = useCallback(async (timeRange: string, metrics: string[]) => {
    return { report: 'Analytics report generation not yet implemented in RTK Query' };
  }, []);

  const exportAnalyticsData = useCallback(async (format: string, timeRange: string) => {
    return { data: 'Analytics data export not yet implemented in RTK Query' };
  }, []);

  return {
    // Data
    overview,
    userAnalytics,
    donationAnalytics,
    claimAnalytics,
    geographicAnalytics,
    performanceAnalytics,
    
    // Actions
    getOverview,
    getUserAnalytics,
    getDonationAnalytics,
    getClaimAnalytics,
    getGeographicAnalytics,
    getPerformanceAnalytics,
    getRatingAnalytics,
    getPersonalAnalytics,
    getPersonalImpact,
    getPersonalTrends,
    getPersonalAchievements,
    generateAnalyticsReport,
    exportAnalyticsData,
    
    // State
    loading: isLoading,
    error: error ? (error as any)?.data?.message || 'An error occurred' : null,
    clearError: () => {}, // RTK Query handles error clearing automatically
  };
}; 