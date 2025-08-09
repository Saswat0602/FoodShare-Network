'use client';

import { useState, useEffect, useCallback } from 'react';
import { completeAdminService, UserAnalytics, DonationAnalytics, GeographicAnalytics } from '../../services/completeAdminService';

export interface UseAdminAnalyticsReturn {
  // User analytics
  userAnalytics: UserAnalytics | null;
  userAnalyticsLoading: boolean;
  userAnalyticsError: string | null;
  
  // Donation analytics
  donationAnalytics: DonationAnalytics | null;
  donationAnalyticsLoading: boolean;
  donationAnalyticsError: string | null;
  
  // Geographic analytics
  geographicAnalytics: GeographicAnalytics | null;
  geographicAnalyticsLoading: boolean;
  geographicAnalyticsError: string | null;
  
  // Current period
  currentPeriod: string;
  
  // Actions
  loadUserAnalytics: (period?: string) => Promise<void>;
  loadDonationAnalytics: (period?: string) => Promise<void>;
  loadGeographicAnalytics: () => Promise<void>;
  setPeriod: (period: string) => void;
  refreshAll: () => Promise<void>;
}

export function useAdminAnalytics(
  initialPeriod: string = '30d'
): UseAdminAnalyticsReturn {
  // User analytics state
  const [userAnalytics, setUserAnalytics] = useState<UserAnalytics | null>(null);
  const [userAnalyticsLoading, setUserAnalyticsLoading] = useState(false);
  const [userAnalyticsError, setUserAnalyticsError] = useState<string | null>(null);

  // Donation analytics state
  const [donationAnalytics, setDonationAnalytics] = useState<DonationAnalytics | null>(null);
  const [donationAnalyticsLoading, setDonationAnalyticsLoading] = useState(false);
  const [donationAnalyticsError, setDonationAnalyticsError] = useState<string | null>(null);

  // Geographic analytics state
  const [geographicAnalytics, setGeographicAnalytics] = useState<GeographicAnalytics | null>(null);
  const [geographicAnalyticsLoading, setGeographicAnalyticsLoading] = useState(false);
  const [geographicAnalyticsError, setGeographicAnalyticsError] = useState<string | null>(null);

  // Current period
  const [currentPeriod, setCurrentPeriod] = useState(initialPeriod);

  // Load user analytics
  const loadUserAnalytics = useCallback(async (period: string = currentPeriod) => {
    try {
      setUserAnalyticsLoading(true);
      setUserAnalyticsError(null);
      
      const data = await completeAdminService.getUserAnalytics(period);
      setUserAnalytics(data);
    } catch (error) {
      console.error('Failed to load user analytics:', error);
      setUserAnalyticsError(error instanceof Error ? error.message : 'Failed to load user analytics');
    } finally {
      setUserAnalyticsLoading(false);
    }
  }, [currentPeriod]);

  // Load donation analytics
  const loadDonationAnalytics = useCallback(async (period: string = currentPeriod) => {
    try {
      setDonationAnalyticsLoading(true);
      setDonationAnalyticsError(null);
      
      const data = await completeAdminService.getDonationAnalytics(period);
      setDonationAnalytics(data);
    } catch (error) {
      console.error('Failed to load donation analytics:', error);
      setDonationAnalyticsError(error instanceof Error ? error.message : 'Failed to load donation analytics');
    } finally {
      setDonationAnalyticsLoading(false);
    }
  }, [currentPeriod]);

  // Load geographic analytics
  const loadGeographicAnalytics = useCallback(async () => {
    try {
      setGeographicAnalyticsLoading(true);
      setGeographicAnalyticsError(null);
      
      const data = await completeAdminService.getGeographicAnalytics();
      setGeographicAnalytics(data);
    } catch (error) {
      console.error('Failed to load geographic analytics:', error);
      setGeographicAnalyticsError(error instanceof Error ? error.message : 'Failed to load geographic analytics');
    } finally {
      setGeographicAnalyticsLoading(false);
    }
  }, []);

  // Set period and reload data
  const setPeriod = useCallback((period: string) => {
    setCurrentPeriod(period);
    loadUserAnalytics(period);
    loadDonationAnalytics(period);
  }, [loadUserAnalytics, loadDonationAnalytics]);

  // Refresh all data
  const refreshAll = useCallback(async () => {
    await Promise.all([
      loadUserAnalytics(),
      loadDonationAnalytics(),
      loadGeographicAnalytics()
    ]);
  }, [loadUserAnalytics, loadDonationAnalytics, loadGeographicAnalytics]);

  // Initial load
  useEffect(() => {
    refreshAll();
  }, []);

  return {
    userAnalytics,
    userAnalyticsLoading,
    userAnalyticsError,
    donationAnalytics,
    donationAnalyticsLoading,
    donationAnalyticsError,
    geographicAnalytics,
    geographicAnalyticsLoading,
    geographicAnalyticsError,
    currentPeriod,
    loadUserAnalytics,
    loadDonationAnalytics,
    loadGeographicAnalytics,
    setPeriod,
    refreshAll
  };
}

export default useAdminAnalytics;
