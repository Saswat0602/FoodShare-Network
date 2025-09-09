import { useState, useEffect, useCallback } from 'react';
import { analyticsService } from '../services/analyticsService';
import {
  PersonalAnalytics,
  PlatformAnalytics,
  UserAnalytics,
  DonationAnalytics,
  ClaimAnalytics,
  RatingAnalytics,
  AnalyticsFilters,
} from '../types/analytics';

interface UseAnalyticsState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const usePersonalAnalyticsWeb = (): UseAnalyticsState<PersonalAnalytics> => {
  const [data, setData] = useState<PersonalAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching personal analytics...');
      const response = await analyticsService.getPersonalAnalytics();
      
      if (response.success && response.data) {
        console.log('Personal analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        console.error('Failed to fetch personal analytics:', response.error);
        setError(response.error || 'Failed to fetch personal analytics');
      }
    } catch (err) {
      console.error('Personal analytics fetch error:', err);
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

export const usePlatformAnalyticsWeb = (filters?: AnalyticsFilters): UseAnalyticsState<PlatformAnalytics> => {
  const [data, setData] = useState<PlatformAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching platform analytics with filters:', filters);
      const response = await analyticsService.getPlatformOverview(filters);
      
      if (response.success && response.data) {
        console.log('Platform analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        console.error('Failed to fetch platform analytics:', response.error);
        setError(response.error || 'Failed to fetch platform analytics');
      }
    } catch (err) {
      console.error('Platform analytics fetch error:', err);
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

export const useUserAnalyticsWeb = (filters?: AnalyticsFilters): UseAnalyticsState<UserAnalytics> => {
  const [data, setData] = useState<UserAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching user analytics with filters:', filters);
      const response = await analyticsService.getUserAnalytics(filters);
      
      if (response.success && response.data) {
        console.log('User analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        console.error('Failed to fetch user analytics:', response.error);
        setError(response.error || 'Failed to fetch user analytics');
      }
    } catch (err) {
      console.error('User analytics fetch error:', err);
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

export const useDonationAnalyticsWeb = (filters?: AnalyticsFilters): UseAnalyticsState<DonationAnalytics> => {
  const [data, setData] = useState<DonationAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching donation analytics with filters:', filters);
      const response = await analyticsService.getDonationAnalytics(filters);
      
      if (response.success && response.data) {
        console.log('Donation analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        console.error('Failed to fetch donation analytics:', response.error);
        setError(response.error || 'Failed to fetch donation analytics');
      }
    } catch (err) {
      console.error('Donation analytics fetch error:', err);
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

export const useClaimAnalyticsWeb = (filters?: AnalyticsFilters): UseAnalyticsState<ClaimAnalytics> => {
  const [data, setData] = useState<ClaimAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching claim analytics with filters:', filters);
      const response = await analyticsService.getClaimAnalytics(filters);
      
      if (response.success && response.data) {
        console.log('Claim analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        console.error('Failed to fetch claim analytics:', response.error);
        setError(response.error || 'Failed to fetch claim analytics');
      }
    } catch (err) {
      console.error('Claim analytics fetch error:', err);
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

export const useRatingAnalyticsWeb = (filters?: AnalyticsFilters): UseAnalyticsState<RatingAnalytics> => {
  const [data, setData] = useState<RatingAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching rating analytics with filters:', filters);
      const response = await analyticsService.getRatingAnalytics(filters);
      
      if (response.success && response.data) {
        console.log('Rating analytics fetched successfully:', response.data);
        setData(response.data);
      } else {
        console.error('Failed to fetch rating analytics:', response.error);
        setError(response.error || 'Failed to fetch rating analytics');
      }
    } catch (err) {
      console.error('Rating analytics fetch error:', err);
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
export const useAllAnalyticsWeb = (filters?: AnalyticsFilters) => {
  const personalAnalytics = usePersonalAnalyticsWeb();
  const platformAnalytics = usePlatformAnalyticsWeb(filters);
  const userAnalytics = useUserAnalyticsWeb(filters);
  const donationAnalytics = useDonationAnalyticsWeb(filters);
  const claimAnalytics = useClaimAnalyticsWeb(filters);
  const ratingAnalytics = useRatingAnalyticsWeb(filters);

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