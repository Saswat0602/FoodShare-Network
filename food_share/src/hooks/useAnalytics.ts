import { useState, useEffect, useCallback } from 'react';
import { analyticsService } from '../services/analyticsService';

import { logger } from '../utils/logger';
import {  PersonalAnalytics,
  PlatformAnalytics,
  UserAnalytics,
  DonationAnalytics,
  ClaimAnalytics,
  RatingAnalytics,
  CommunityAnalytics,
  GeographicAnalytics,
  PerformanceMetrics,
  AnalyticsFilters,
} from '../types/analytics';

interface UseAnalyticsState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const usePersonalAnalytics = (): UseAnalyticsState<PersonalAnalytics> => {
  const [data, setData] = useState<PersonalAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      logger.debug('Fetching personal analytics...');
      const response = await analyticsService.getPersonalAnalytics();
      
      if (response.success && response.data) {
        logger.debug('Personal analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        logger.error('Failed to fetch personal analytics:', response.error);
        setError(response.error || 'Failed to fetch personal analytics');
      }
    } catch (err) {
      logger.error('Personal analytics fetch error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
};

export const usePlatformAnalytics = (filters?: AnalyticsFilters): UseAnalyticsState<PlatformAnalytics> => {
  const [data, setData] = useState<PlatformAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      logger.debug('Fetching platform analytics with filters:', filters);
      const response = await analyticsService.getPlatformOverview(filters);
      
      if (response.success && response.data) {
        logger.debug('Platform analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        logger.error('Failed to fetch platform analytics:', response.error);
        setError(response.error || 'Failed to fetch platform analytics');
      }
    } catch (err) {
      logger.error('Platform analytics fetch error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
};

export const useUserAnalytics = (filters?: AnalyticsFilters): UseAnalyticsState<UserAnalytics> => {
  const [data, setData] = useState<UserAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      logger.debug('Fetching user analytics with filters:', filters);
      const response = await analyticsService.getUserAnalytics(filters);
      
      if (response.success && response.data) {
        logger.debug('User analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        logger.error('Failed to fetch user analytics:', response.error);
        setError(response.error || 'Failed to fetch user analytics');
      }
    } catch (err) {
      logger.error('User analytics fetch error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
};

export const useDonationAnalytics = (filters?: AnalyticsFilters): UseAnalyticsState<DonationAnalytics> => {
  const [data, setData] = useState<DonationAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      logger.debug('Fetching donation analytics with filters:', filters);
      const response = await analyticsService.getDonationAnalytics(filters);
      
      if (response.success && response.data) {
        logger.debug('Donation analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        logger.error('Failed to fetch donation analytics:', response.error);
        setError(response.error || 'Failed to fetch donation analytics');
      }
    } catch (err) {
      logger.error('Donation analytics fetch error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
};

export const useClaimAnalytics = (filters?: AnalyticsFilters): UseAnalyticsState<ClaimAnalytics> => {
  const [data, setData] = useState<ClaimAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      logger.debug('Fetching claim analytics with filters:', filters);
      const response = await analyticsService.getClaimAnalytics(filters);
      
      if (response.success && response.data) {
        logger.debug('Claim analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        logger.error('Failed to fetch claim analytics:', response.error);
        setError(response.error || 'Failed to fetch claim analytics');
      }
    } catch (err) {
      logger.error('Claim analytics fetch error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
};

export const useRatingAnalytics = (filters?: AnalyticsFilters): UseAnalyticsState<RatingAnalytics> => {
  const [data, setData] = useState<RatingAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      logger.debug('Fetching rating analytics with filters:', filters);
      const response = await analyticsService.getRatingAnalytics(filters);
      
      if (response.success && response.data) {
        logger.debug('Rating analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        logger.error('Failed to fetch rating analytics:', response.error);
        setError(response.error || 'Failed to fetch rating analytics');
      }
    } catch (err) {
      logger.error('Rating analytics fetch error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
};

// Combined hook for all analytics
export const useAllAnalytics = (filters?: AnalyticsFilters) => {
  const personalAnalytics = usePersonalAnalytics();
  const platformAnalytics = usePlatformAnalytics(filters);
  const userAnalytics = useUserAnalytics(filters);
  const donationAnalytics = useDonationAnalytics(filters);
  const claimAnalytics = useClaimAnalytics(filters);
  const ratingAnalytics = useRatingAnalytics(filters);

  const refetchAll = useCallback(async () => {
    await Promise.all([
      personalAnalytics.refetch(),
      platformAnalytics.refetch(),
      userAnalytics.refetch(),
      donationAnalytics.refetch(),
      claimAnalytics.refetch(),
      ratingAnalytics.refetch(),
    ]);
  }, [
    personalAnalytics.refetch,
    platformAnalytics.refetch,
    userAnalytics.refetch,
    donationAnalytics.refetch,
    claimAnalytics.refetch,
    ratingAnalytics.refetch,
  ]);

  return {
    personal: personalAnalytics,
    platform: platformAnalytics,
    users: userAnalytics,
    donations: donationAnalytics,
    claims: claimAnalytics,
    ratings: ratingAnalytics,
    refetchAll,
    loading: personalAnalytics.loading || platformAnalytics.loading || userAnalytics.loading || 
             donationAnalytics.loading || claimAnalytics.loading || ratingAnalytics.loading,
    error: personalAnalytics.error || platformAnalytics.error || userAnalytics.error || 
           donationAnalytics.error || claimAnalytics.error || ratingAnalytics.error,
  };
};

// Community Analytics Hook
export const useCommunityAnalytics = (filters?: AnalyticsFilters): UseAnalyticsState<CommunityAnalytics> => {
  const [data, setData] = useState<CommunityAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      logger.debug('Fetching community analytics...');
      const response = await analyticsService.getCommunityAnalytics(filters);
      
      if (response.success && response.data) {
        logger.debug('Community analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        logger.error('Failed to fetch community analytics:', response.error);
        setError(response.error || 'Failed to fetch community analytics');
      }
    } catch (err) {
      logger.error('Community analytics fetch error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

// Geographic Analytics Hook
export const useGeographicAnalytics = (filters?: AnalyticsFilters): UseAnalyticsState<GeographicAnalytics> => {
  const [data, setData] = useState<GeographicAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      logger.debug('Fetching geographic analytics...');
      const response = await analyticsService.getGeographicAnalytics(filters);
      
      if (response.success && response.data) {
        logger.debug('Geographic analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        logger.error('Failed to fetch geographic analytics:', response.error);
        setError(response.error || 'Failed to fetch geographic analytics');
      }
    } catch (err) {
      logger.error('Geographic analytics fetch error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

// Performance Metrics Hook
export const usePerformanceMetrics = (filters?: AnalyticsFilters): UseAnalyticsState<PerformanceMetrics> => {
  const [data, setData] = useState<PerformanceMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      logger.debug('Fetching performance metrics...');
      const response = await analyticsService.getPerformanceMetrics(filters);
      
      if (response.success && response.data) {
        logger.debug('Performance metrics fetched successfully:', response.data);
        setData(response.data);
      } else {
        logger.error('Failed to fetch performance metrics:', response.error);
        setError(response.error || 'Failed to fetch performance metrics');
      }
    } catch (err) {
      logger.error('Performance metrics fetch error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};