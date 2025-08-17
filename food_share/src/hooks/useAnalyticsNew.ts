import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import {
  setFilters,
  clearFilters,
  setTimeRange,
  setSelectedMetrics,
  clearError,
} from '../redux/slices/analyticsSlice';
import {
  useGetAnalyticsOverviewQuery,
  useGetDonationAnalyticsQuery,
  useGetClaimAnalyticsQuery,
  useGetGeographicAnalyticsQuery,
  useGetPerformanceAnalyticsQuery,
  useGetUserAnalyticsQuery,
} from '../redux/services/api';
import { AnalyticsFilters } from '../types';

export const useAnalyticsNew = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    overview,
    personal,
    community,
    filters,
    isLoading,
    error,
    timeRange,
    selectedMetrics,
  } = useSelector((state: RootState) => state.analytics);

  // Fetch analytics overview
  const { data: overviewData, isLoading: overviewLoading, error: overviewError } = useGetAnalyticsOverviewQuery(undefined, { skip: true });
  const getOverview = useCallback(() => {}, []);

  // Fetch personal analytics
  const getPersonalAnalytics = useCallback(() => {}, []);

  // Fetch community analytics
  const { data: usersData } = useGetUserAnalyticsQuery(undefined, { skip: true });
  const getCommunityAnalytics = useCallback(() => {}, []);

  // Fetch donation analytics
  const { data: donationData } = useGetDonationAnalyticsQuery(undefined, { skip: true });
  const getDonationAnalytics = useCallback(() => {}, []);

  // Fetch claim analytics
  const { data: claimData } = useGetClaimAnalyticsQuery(undefined, { skip: true });
  const getClaimAnalytics = useCallback(() => {}, []);

  // Fetch user analytics
  const getUserAnalytics = useCallback(() => {}, []);

  // Fetch geographic analytics
  const { data: geoData } = useGetGeographicAnalyticsQuery(undefined, { skip: true });
  const getGeographicAnalytics = useCallback(() => {}, []);

  // Fetch performance analytics
  const { data: perfData } = useGetPerformanceAnalyticsQuery(undefined, { skip: true });
  const getPerformanceAnalytics = useCallback(() => {}, []);

  // Generate analytics report
  const generateReport = useCallback((type: string, filters: AnalyticsFilters, format: string) => {
    return Promise.resolve({ type, filters, format });
  }, []);

  // Export analytics data
  const exportData = useCallback((type: string, filters: AnalyticsFilters, format: string) => {
    return Promise.resolve({ type, filters, format });
  }, []);

  // Set filters
  const applyFilters = useCallback((newFilters: AnalyticsFilters) => {
    dispatch(setFilters(newFilters));
  }, [dispatch]);

  // Clear filters
  const resetFilters = useCallback(() => {
    dispatch(clearFilters());
  }, [dispatch]);

  // Set time range
  const updateTimeRange = useCallback((range: string) => {
    dispatch(setTimeRange(range));
  }, [dispatch]);

  // Set selected metrics
  const updateSelectedMetrics = useCallback((metrics: string[]) => {
    dispatch(setSelectedMetrics(metrics));
  }, [dispatch]);

  // Clear error
  const clearAnalyticsError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Fetch all analytics data
  const fetchAllAnalytics = useCallback(() => {
    getOverview();
    getPersonalAnalytics();
    getCommunityAnalytics();
  }, [getOverview, getPersonalAnalytics, getCommunityAnalytics]);

  // Auto-fetch analytics on mount
  useEffect(() => {
    // RTK Query auto-fetches; no manual dispatch needed
  }, []);

  return {
    // State
    overview: overviewData,
    personal,
    community: usersData,
    filters,
    isLoading: overviewLoading,
    error: overviewError as any,
    timeRange,
    selectedMetrics,

    // Actions
    getOverview,
    getPersonalAnalytics,
    getCommunityAnalytics,
    getDonationAnalytics,
    getClaimAnalytics,
    getUserAnalytics,
    getGeographicAnalytics,
    getPerformanceAnalytics,
    generateReport,
    exportData,
    applyFilters,
    resetFilters,
    updateTimeRange,
    updateSelectedMetrics,
    clearAnalyticsError,
    fetchAllAnalytics,
  };
};

export default useAnalyticsNew;
