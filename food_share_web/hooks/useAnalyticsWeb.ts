import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import analyticsService from '../services/analyticsService';
import {
  fetchAnalyticsOverview,
  fetchUserAnalytics,
  fetchDonationAnalytics,
  fetchClaimAnalytics,
  fetchRatingAnalytics,
  fetchGeographicAnalytics,
  fetchPerformanceMetrics,
  fetchPersonalAnalytics,
  fetchCommunityAnalytics,
  clearError,
} from '../redux/slices/analyticsSlice';
import { AnalyticsFilters } from '../types/analytics';

export const useAnalyticsWeb = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    overview,
    userAnalytics,
    donationAnalytics,
    claimAnalytics,
    ratingAnalytics,
    geographicAnalytics,
    performanceMetrics,
    personal,
    community,
    isLoading,
    error,
  } = useSelector((state: RootState) => state.analytics);

  // Platform Analytics
  const getPlatformOverview = useCallback(
    async (days?: number) => {
      return dispatch(fetchAnalyticsOverview(days));
    },
    [dispatch]
  );

  const getUserAnalyticsData = useCallback(
    async (days?: number) => {
      return dispatch(fetchUserAnalytics(days));
    },
    [dispatch]
  );

  const getDonationAnalyticsData = useCallback(
    async (days?: number) => {
      return dispatch(fetchDonationAnalytics(days));
    },
    [dispatch]
  );

  const getClaimAnalyticsData = useCallback(
    async (days?: number) => {
      return dispatch(fetchClaimAnalytics(days));
    },
    [dispatch]
  );

  const getRatingAnalyticsData = useCallback(
    async (days?: number) => {
      return dispatch(fetchRatingAnalytics(days));
    },
    [dispatch]
  );

  const getGeographicAnalyticsData = useCallback(
    async () => {
      return dispatch(fetchGeographicAnalytics());
    },
    [dispatch]
  );

  const getPerformanceMetricsData = useCallback(
    async (days?: number) => {
      return dispatch(fetchPerformanceMetrics(days));
    },
    [dispatch]
  );

  const getPersonalAnalyticsData = useCallback(
    async () => {
      return dispatch(fetchPersonalAnalytics());
    },
    [dispatch]
  );

  const getCommunityAnalyticsData = useCallback(
    async () => {
      return dispatch(fetchCommunityAnalytics());
    },
    [dispatch]
  );

  // Custom analytics queries (service call only)
  const getCustomAnalytics = useCallback(
    async (query: Record<string, unknown>) => {
      try {
        // This method doesn't exist in the service, so we'll return a placeholder
        console.warn('getCustomAnalytics is not implemented in the service');
        return null;
      } catch (error: any) {
        console.error('Error getting custom analytics:', error);
        throw error;
      }
    },
    []
  );

  // Export analytics data (service call only)
  const exportAnalyticsData = useCallback(
    async (filters?: AnalyticsFilters, format: 'csv' | 'json' | 'pdf' = 'csv') => {
      try {
        // This method doesn't exist in the service, so we'll return a placeholder
        console.warn('exportAnalyticsData is not implemented in the service');
        return null;
      } catch (error: any) {
        console.error('Error exporting analytics data:', error);
        throw error;
      }
    },
    []
  );

  // Get real-time analytics (service call only)
  const getRealTimeAnalytics = useCallback(async () => {
    try {
      // This method doesn't exist in the service, so we'll return a placeholder
      console.warn('getRealTimeAnalytics is not implemented in the service');
      return null;
    } catch (error: any) {
      console.error('Error getting real-time analytics:', error);
      throw error;
    }
  }, []);

  // Get analytics insights (service call only)
  const getAnalyticsInsights = useCallback(
    async (type: 'trends' | 'anomalies' | 'recommendations' = 'trends') => {
      try {
        // This method doesn't exist in the service, so we'll return a placeholder
        console.warn('getAnalyticsInsights is not implemented in the service');
        return null;
      } catch (error: any) {
        console.error('Error getting analytics insights:', error);
        throw error;
      }
    },
    []
  );

  // Clear error
  const clearAnalyticsError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    // State
    overview,
    userAnalytics,
    donationAnalytics,
    claimAnalytics,
    ratingAnalytics,
    geographicAnalytics,
    performanceMetrics,
    personal,
    community,
    isLoading,
    error,
    loading: isLoading, // Alias for backward compatibility

    // Redux actions
    fetchPlatformOverview: getPlatformOverview,
    fetchUserAnalytics: getUserAnalyticsData,
    fetchDonationAnalytics: getDonationAnalyticsData,
    fetchClaimAnalytics: getClaimAnalyticsData,
    fetchRatingAnalytics: getRatingAnalyticsData,
    fetchGeographicAnalytics: getGeographicAnalyticsData,
    fetchPerformanceMetrics: getPerformanceMetricsData,
    fetchPersonalAnalytics: getPersonalAnalyticsData,
    fetchCommunityAnalytics: getCommunityAnalyticsData,

    // Service calls
    getCustomAnalytics,
    exportAnalyticsData,
    getRealTimeAnalytics,
    getAnalyticsInsights,

    // Utility actions
    clearError: clearAnalyticsError,
  };
};
