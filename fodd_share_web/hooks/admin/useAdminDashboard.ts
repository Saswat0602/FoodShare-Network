'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { completeAdminService, AdminDashboardStats } from '../../services/completeAdminService';
import { AdvancedDashboard, AdvancedAnalyticsQuery, AdminStatsOverview, TimePeriod } from '../../types/admin';
import { RootState } from '../../redux/store';

export interface UseAdminDashboardReturn {
  // Basic dashboard
  dashboardStats: AdminDashboardStats | null;
  dashboardLoading: boolean;
  dashboardError: string | null;
  
  // Advanced dashboard
  advancedDashboard: AdvancedDashboard | null;
  advancedLoading: boolean;
  advancedError: string | null;
  
  // Stats overview
  statsOverview: AdminStatsOverview | null;
  statsLoading: boolean;
  statsError: string | null;
  
  // Current query
  currentQuery: AdvancedAnalyticsQuery;
  
  // Actions
  loadDashboard: () => Promise<void>;
  loadAdvancedDashboard: (query?: AdvancedAnalyticsQuery) => Promise<void>;
  loadStatsOverview: () => Promise<void>;
  updateQuery: (query: AdvancedAnalyticsQuery) => void;
  refreshAll: () => Promise<void>;
}

export function useAdminDashboard(
  initialQuery: AdvancedAnalyticsQuery = { 
    period: TimePeriod.LAST_30_DAYS,
    includeComparison: true 
  }
): UseAdminDashboardReturn {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  // Basic dashboard state
  const [dashboardStats, setDashboardStats] = useState<AdminDashboardStats | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  // Advanced dashboard state
  const [advancedDashboard, setAdvancedDashboard] = useState<AdvancedDashboard | null>(null);
  const [advancedLoading, setAdvancedLoading] = useState(false);
  const [advancedError, setAdvancedError] = useState<string | null>(null);

  // Stats overview state
  const [statsOverview, setStatsOverview] = useState<AdminStatsOverview | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  // Query state
  const [currentQuery, setCurrentQuery] = useState<AdvancedAnalyticsQuery>(initialQuery);

  // Load basic dashboard
  const loadDashboard = useCallback(async () => {
    try {
      setDashboardLoading(true);
      setDashboardError(null);
      
      const data = await completeAdminService.getDashboardStats();
      setDashboardStats(data);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
      setDashboardError(error instanceof Error ? error.message : 'Failed to load dashboard');
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  // Load advanced dashboard
  const loadAdvancedDashboard = useCallback(async (query: AdvancedAnalyticsQuery = currentQuery) => {
    try {
      setAdvancedLoading(true);
      setAdvancedError(null);
      
      const data = await completeAdminService.getAdvancedDashboard(query);
      setAdvancedDashboard(data);
    } catch (error) {
      console.error('Failed to load advanced dashboard:', error);
      setAdvancedError(error instanceof Error ? error.message : 'Failed to load advanced dashboard');
    } finally {
      setAdvancedLoading(false);
    }
  }, [currentQuery]);

  // Load stats overview
  const loadStatsOverview = useCallback(async () => {
    try {
      setStatsLoading(true);
      setStatsError(null);
      
      const data = await completeAdminService.getStatsOverview();
      setStatsOverview(data);
    } catch (error) {
      console.error('Failed to load stats overview:', error);
      setStatsError(error instanceof Error ? error.message : 'Failed to load stats overview');
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Update query and reload advanced dashboard
  const updateQuery = useCallback((query: AdvancedAnalyticsQuery) => {
    setCurrentQuery(query);
    loadAdvancedDashboard(query);
  }, [loadAdvancedDashboard]);

  // Refresh all data
  const refreshAll = useCallback(async () => {
    await Promise.all([
      loadDashboard(),
      loadAdvancedDashboard(),
      loadStatsOverview()
    ]);
  }, [loadDashboard, loadAdvancedDashboard, loadStatsOverview]);

  // Initial load - only run once on mount and when authenticated
  useEffect(() => {
    if (!isAuthenticated || !user || user.role !== 'ADMIN') {
      return;
    }
    
    const loadInitialData = async () => {
      await Promise.all([
        loadDashboard(),
        loadAdvancedDashboard(),
        loadStatsOverview()
      ]);
    };
    loadInitialData();
  }, [isAuthenticated, user]); // Only run when authentication state changes

  return {
    dashboardStats,
    dashboardLoading,
    dashboardError,
    advancedDashboard,
    advancedLoading,
    advancedError,
    statsOverview,
    statsLoading,
    statsError,
    currentQuery,
    loadDashboard,
    loadAdvancedDashboard,
    loadStatsOverview,
    updateQuery,
    refreshAll
  };
}

export default useAdminDashboard;
