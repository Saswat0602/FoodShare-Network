import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import {
  fetchAnalyticsOverview,
  fetchPersonalAnalytics,
  fetchCommunityAnalytics,
  fetchDonationAnalytics,
  fetchClaimAnalytics,
  fetchUserAnalytics,
  fetchGeographicAnalytics,
  fetchPerformanceAnalytics,
  generateAnalyticsReport,
  exportAnalyticsData,
  setFilters,
  clearFilters,
  setTimeRange,
  setSelectedMetrics,
  clearError,
} from '../redux/slices/analyticsSlice';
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
  const getOverview = useCallback(() => {
    dispatch(fetchAnalyticsOverview());
  }, [dispatch]);

  // Fetch personal analytics
  const getPersonalAnalytics = useCallback(() => {
    dispatch(fetchPersonalAnalytics());
  }, [dispatch]);

  // Fetch community analytics
  const getCommunityAnalytics = useCallback(() => {
    dispatch(fetchCommunityAnalytics());
  }, [dispatch]);

  // Fetch donation analytics
  const getDonationAnalytics = useCallback(() => {
    dispatch(fetchDonationAnalytics());
  }, [dispatch]);

  // Fetch claim analytics
  const getClaimAnalytics = useCallback(() => {
    dispatch(fetchClaimAnalytics());
  }, [dispatch]);

  // Fetch user analytics
  const getUserAnalytics = useCallback(() => {
    dispatch(fetchUserAnalytics());
  }, [dispatch]);

  // Fetch geographic analytics
  const getGeographicAnalytics = useCallback(() => {
    dispatch(fetchGeographicAnalytics());
  }, [dispatch]);

  // Fetch performance analytics
  const getPerformanceAnalytics = useCallback(() => {
    dispatch(fetchPerformanceAnalytics());
  }, [dispatch]);

  // Generate analytics report
  const generateReport = useCallback((type: string, filters: AnalyticsFilters, format: string) => {
    return dispatch(generateAnalyticsReport({ type, filters, format }));
  }, [dispatch]);

  // Export analytics data
  const exportData = useCallback((type: string, filters: AnalyticsFilters, format: string) => {
    return dispatch(exportAnalyticsData({ type, filters, format }));
  }, [dispatch]);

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
    if (!overview && !isLoading) {
      // Call dispatch functions directly instead of using fetchAllAnalytics to prevent infinite loop
      dispatch(fetchAnalyticsOverview());
      dispatch(fetchPersonalAnalytics());
      dispatch(fetchCommunityAnalytics());
    }
  }, [overview, isLoading, dispatch]); // Remove timeRange dependency

  return {
    // State
    overview,
    personal,
    community,
    filters,
    isLoading,
    error,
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
