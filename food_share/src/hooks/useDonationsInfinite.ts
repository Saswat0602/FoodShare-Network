import { useState, useCallback, useRef, useEffect } from 'react';
import { Donation, DonationFilters } from '../types/donations';
import donationsService from '../services/donationsService';
import { logger } from '../utils/logger';

interface UseDonationsInfiniteOptions {
  initialFilters?: DonationFilters;
  limit?: number;
  enabled?: boolean;
}

interface UseDonationsInfiniteReturn {
  // Data
  donations: Donation[];
  hasNextPage: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  
  // Actions
  fetchNextPage: () => Promise<void>;
  refresh: () => Promise<void>;
  applyFilters: (filters: DonationFilters) => Promise<void>;
  reset: () => void;
  
  // State
  currentFilters: DonationFilters;
  totalCount: number;
}

export const useDonationsInfinite = (options: UseDonationsInfiniteOptions = {}): UseDonationsInfiniteReturn => {
  const { initialFilters = {}, limit = 10, enabled = true } = options;
  
  // State
  const [donations, setDonations] = useState<Donation[]>([]);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentFilters, setCurrentFilters] = useState<DonationFilters>(initialFilters);
  const [totalCount, setTotalCount] = useState(0);
  
  // Refs
  const nextCursor = useRef<string | null>(null);
  const isInitialLoad = useRef(true);
  const abortController = useRef<AbortController | null>(null);

  // Fetch donations function
  const fetchDonations = useCallback(async (
    filters: DonationFilters,
    isLoadMore: boolean = false,
    cursor?: string | null
  ) => {
    if (!enabled) return;

    try {
      // Cancel previous request
      if (abortController.current) {
        abortController.current.abort();
      }
      abortController.current = new AbortController();

      const requestFilters: DonationFilters = {
        ...filters,
        limit,
        ...(cursor && { cursor }),
      };

      logger.debug('Fetching donations:', { requestFilters, isLoadMore });

      const response = await donationsService.getDonations(requestFilters);
      
      if (abortController.current.signal.aborted) {
        return;
      }

      const newDonations = response.donations || [];
      const pagination = response.pagination || {};
      
      if (isLoadMore) {
        setDonations(prev => [...prev, ...newDonations]);
      } else {
        setDonations(newDonations);
        isInitialLoad.current = false;
      }
      
      setHasNextPage(pagination.hasNextPage || false);
      nextCursor.current = pagination.cursor || null;
      setTotalCount(pagination.total || newDonations.length);
      setError(null);
      
      logger.debug('Donations fetched successfully:', {
        newCount: newDonations.length,
        totalCount: isLoadMore ? donations.length + newDonations.length : newDonations.length,
        hasNextPage: pagination.hasNextPage,
        nextCursor: pagination.cursor,
      });
      
    } catch (err: any) {
      if (abortController.current?.signal.aborted) {
        return;
      }
      
      logger.error('Error fetching donations:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to fetch donations';
      setError(errorMessage);
      
      if (!isLoadMore) {
        setDonations([]);
        setHasNextPage(false);
        nextCursor.current = null;
      }
    } finally {
      if (isLoadMore) {
        setIsLoadingMore(false);
      } else {
        setIsLoading(false);
      }
    }
  }, [enabled, limit, donations.length]);

  // Load more function
  const fetchNextPage = useCallback(async () => {
    if (!hasNextPage || isLoadingMore || isLoading) {
      return;
    }

    setIsLoadingMore(true);
    await fetchDonations(currentFilters, true, nextCursor.current);
  }, [hasNextPage, isLoadingMore, isLoading, currentFilters, fetchDonations]);

  // Refresh function
  const refresh = useCallback(async () => {
    setIsLoading(true);
    nextCursor.current = null;
    setHasNextPage(true);
    await fetchDonations(currentFilters, false);
  }, [currentFilters, fetchDonations]);

  // Apply filters function
  const applyFilters = useCallback(async (filters: DonationFilters) => {
    setCurrentFilters(filters);
    setIsLoading(true);
    nextCursor.current = null;
    setHasNextPage(true);
    await fetchDonations(filters, false);
  }, [fetchDonations]);

  // Reset function
  const reset = useCallback(() => {
    setDonations([]);
    setHasNextPage(true);
    setIsLoading(false);
    setIsLoadingMore(false);
    setError(null);
    setCurrentFilters(initialFilters);
    setTotalCount(0);
    nextCursor.current = null;
    isInitialLoad.current = true;
    
    if (abortController.current) {
      abortController.current.abort();
    }
  }, [initialFilters]);

  // Initial load
  useEffect(() => {
    if (enabled && isInitialLoad.current) {
      setIsLoading(true);
      fetchDonations(initialFilters, false);
    }
  }, [enabled, initialFilters, fetchDonations]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, []);

  return {
    // Data
    donations,
    hasNextPage,
    isLoading,
    isLoadingMore,
    error,
    
    // Actions
    fetchNextPage,
    refresh,
    applyFilters,
    reset,
    
    // State
    currentFilters,
    totalCount,
  };
};

// Hook for nearby donations with infinite scroll
export const useNearbyDonationsInfinite = (
  latitude: number,
  longitude: number,
  radius: number = 10,
  options: UseDonationsInfiniteOptions = {}
): UseDonationsInfiniteReturn => {
  const { initialFilters = {}, limit = 10, enabled = true } = options;
  
  // State
  const [donations, setDonations] = useState<Donation[]>([]);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentFilters, setCurrentFilters] = useState<DonationFilters>(initialFilters);
  const [totalCount, setTotalCount] = useState(0);
  
  // Refs
  const nextCursor = useRef<string | null>(null);
  const isInitialLoad = useRef(true);
  const abortController = useRef<AbortController | null>(null);

  // Fetch nearby donations function
  const fetchNearbyDonations = useCallback(async (
    filters: DonationFilters,
    isLoadMore: boolean = false,
    cursor?: string | null
  ) => {
    if (!enabled) return;

    try {
      // Cancel previous request
      if (abortController.current) {
        abortController.current.abort();
      }
      abortController.current = new AbortController();

      const requestFilters: DonationFilters = {
        ...filters,
        limit,
        ...(cursor && { cursor }),
      };

      logger.debug('Fetching nearby donations:', { requestFilters, isLoadMore, latitude, longitude, radius });

      const response = await donationsService.getNearbyDonations(
        latitude,
        longitude,
        radius,
        requestFilters
      );
      
      if (abortController.current.signal.aborted) {
        return;
      }

      const newDonations = response.donations || [];
      const pagination = response.pagination || {};
      
      if (isLoadMore) {
        setDonations(prev => [...prev, ...newDonations]);
      } else {
        setDonations(newDonations);
        isInitialLoad.current = false;
      }
      
      setHasNextPage(pagination.hasNextPage || false);
      nextCursor.current = pagination.cursor || null;
      setTotalCount(pagination.total || newDonations.length);
      setError(null);
      
      logger.debug('Nearby donations fetched successfully:', {
        newCount: newDonations.length,
        totalCount: isLoadMore ? donations.length + newDonations.length : newDonations.length,
        hasNextPage: pagination.hasNextPage,
        nextCursor: pagination.cursor,
      });
      
    } catch (err: any) {
      if (abortController.current?.signal.aborted) {
        return;
      }
      
      logger.error('Error fetching nearby donations:', err);
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to fetch nearby donations';
      setError(errorMessage);
      
      if (!isLoadMore) {
        setDonations([]);
        setHasNextPage(false);
        nextCursor.current = null;
      }
    } finally {
      if (isLoadMore) {
        setIsLoadingMore(false);
      } else {
        setIsLoading(false);
      }
    }
  }, [enabled, limit, donations.length, latitude, longitude, radius]);

  // Load more function
  const fetchNextPage = useCallback(async () => {
    if (!hasNextPage || isLoadingMore || isLoading) {
      return;
    }

    setIsLoadingMore(true);
    await fetchNearbyDonations(currentFilters, true, nextCursor.current);
  }, [hasNextPage, isLoadingMore, isLoading, currentFilters, fetchNearbyDonations]);

  // Refresh function
  const refresh = useCallback(async () => {
    setIsLoading(true);
    nextCursor.current = null;
    setHasNextPage(true);
    await fetchNearbyDonations(currentFilters, false);
  }, [currentFilters, fetchNearbyDonations]);

  // Apply filters function
  const applyFilters = useCallback(async (filters: DonationFilters) => {
    setCurrentFilters(filters);
    setIsLoading(true);
    nextCursor.current = null;
    setHasNextPage(true);
    await fetchNearbyDonations(filters, false);
  }, [fetchNearbyDonations]);

  // Reset function
  const reset = useCallback(() => {
    setDonations([]);
    setHasNextPage(true);
    setIsLoading(false);
    setIsLoadingMore(false);
    setError(null);
    setCurrentFilters(initialFilters);
    setTotalCount(0);
    nextCursor.current = null;
    isInitialLoad.current = true;
    
    if (abortController.current) {
      abortController.current.abort();
    }
  }, [initialFilters]);

  // Initial load
  useEffect(() => {
    if (enabled && isInitialLoad.current && latitude && longitude) {
      setIsLoading(true);
      fetchNearbyDonations(initialFilters, false);
    }
  }, [enabled, initialFilters, fetchNearbyDonations, latitude, longitude]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, []);

  return {
    // Data
    donations,
    hasNextPage,
    isLoading,
    isLoadingMore,
    error,
    
    // Actions
    fetchNextPage,
    refresh,
    applyFilters,
    reset,
    
    // State
    currentFilters,
    totalCount,
  };
};
