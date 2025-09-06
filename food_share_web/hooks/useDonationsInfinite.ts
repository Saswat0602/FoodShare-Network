import { useState, useCallback, useRef, useEffect } from 'react';
import { Donation, DonationFilters } from '../types/donations';
import donationsService from '../services/donationsService';

interface UseDonationsInfiniteOptions {
  initialFilters?: DonationFilters;
  limit?: number;
  enabled?: boolean;
  mode?: 'all' | 'my'; // Add mode to distinguish between all donations and user's donations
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
  setMode: (mode: 'all' | 'my') => void;
  
  // State
  currentFilters: DonationFilters;
  totalCount: number;
  currentMode: 'all' | 'my';
}

export const useDonationsInfinite = (options: UseDonationsInfiniteOptions = {}): UseDonationsInfiniteReturn => {
  const { initialFilters = {}, limit = 10, enabled = true, mode = 'all' } = options;
  
  // State
  const [donations, setDonations] = useState<Donation[]>([]);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentFilters, setCurrentFilters] = useState<DonationFilters>(initialFilters);
  const [totalCount, setTotalCount] = useState(0);
  const [currentMode, setCurrentMode] = useState<'all' | 'my'>(mode);
  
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

      console.log('Fetching donations:', { requestFilters, isLoadMore, currentMode });

      // Use different service method based on current mode
      const response = currentMode === 'my' 
        ? await donationsService.getMyDonations(requestFilters)
        : await donationsService.getDonations(requestFilters);
      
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
      
      console.log('Donations fetched successfully:', {
        newCount: newDonations.length,
        totalCount: isLoadMore ? donations.length + newDonations.length : newDonations.length,
        hasNextPage: pagination.hasNextPage,
        nextCursor: pagination.cursor,
        mode: currentMode,
      });
      
    } catch (err: any) {
      if (abortController.current?.signal.aborted) {
        return;
      }
      
      console.error('Error fetching donations:', err);
      setError(err.message || 'Failed to fetch donations');
      
      if (!isLoadMore) {
        setDonations([]);
        setHasNextPage(false);
        setTotalCount(0);
      }
    } finally {
      if (isLoadMore) {
        setIsLoadingMore(false);
      } else {
        setIsLoading(false);
      }
    }
  }, [enabled, limit, currentMode, donations.length]);

  // Fetch next page
  const fetchNextPage = useCallback(async () => {
    if (!hasNextPage || isLoadingMore || isLoading) return;
    
    setIsLoadingMore(true);
    await fetchDonations(currentFilters, true, nextCursor.current);
  }, [hasNextPage, isLoadingMore, isLoading, fetchDonations, currentFilters]);

  // Refresh function
  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    nextCursor.current = null;
    isInitialLoad.current = true;
    await fetchDonations(currentFilters, false);
  }, [fetchDonations, currentFilters]);

  // Apply filters function
  const applyFilters = useCallback(async (filters: DonationFilters) => {
    setCurrentFilters(filters);
    setIsLoading(true);
    setError(null);
    nextCursor.current = null;
    isInitialLoad.current = true;
    await fetchDonations(filters, false);
  }, [fetchDonations]);

  // Reset function
  const reset = useCallback(() => {
    setDonations([]);
    setHasNextPage(true);
    setError(null);
    nextCursor.current = null;
    isInitialLoad.current = true;
    setCurrentFilters(initialFilters);
    setTotalCount(0);
  }, [initialFilters]);

  // Set mode function
  const setMode = useCallback((newMode: 'all' | 'my') => {
    setCurrentMode(newMode);
    // Reset and refetch when mode changes
    reset();
  }, [reset]);

  // Initial load effect
  useEffect(() => {
    if (enabled && isInitialLoad.current) {
      fetchDonations(currentFilters, false);
    }
  }, [enabled, fetchDonations, currentFilters]);

  // Cleanup effect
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
    setMode,
    
    // State
    currentFilters,
    totalCount,
    currentMode,
  };
};