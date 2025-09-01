'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export interface UseAdminDataProps<T, Q extends Record<string, unknown> & { page?: number; limit?: number } = Record<string, unknown> & { page?: number; limit?: number }> {
  fetchFn: (query: Q) => Promise<{ data: T[]; total: number; totalPages: number }>;
  initialQuery?: Partial<Q>;
  dependencies?: unknown[];
}

export interface UseAdminDataReturn<T, Q> {
  data: T[];
  loading: boolean;
  error: string | null;
  total: number;
  totalPages: number;
  query: Q;
  updateQuery: (updates: Partial<Q>) => void;
  refresh: () => void;
  setData: (data: T[]) => void;
}

export function useAdminData<T, Q extends Record<string, unknown> & { page?: number; limit?: number }>({
  fetchFn,
  initialQuery = {} as Partial<Q>,
  dependencies = []
}: UseAdminDataProps<T, Q>): UseAdminDataReturn<T, Q> {
  // Keep a stable reference to fetchFn to avoid infinite re-renders/fetch loops
  const fetchFnRef = useRef(fetchFn);
  useEffect(() => {
    fetchFnRef.current = fetchFn;
  }, [fetchFn]);

  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [query, setQuery] = useState<Q>({ page: 1, limit: 10, ...initialQuery } as Q);
  const hasLoadedOnceRef = useRef(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetchFnRef.current(query);
      
      setData(response.data);
      setTotal(response.total);
      setTotalPages(response.totalPages);
    } catch (err) {
      console.error('Failed to load data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [query, ...dependencies]);

  const updateQuery = useCallback((updates: Partial<Q>) => {
    setQuery(prev => ({
      ...prev,
      ...updates,
      // Reset to page 1 when changing filters (except when changing page directly)
      page: 'page' in updates ? updates.page : 1
    } as Q));
  }, []);

  const refresh = useCallback(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    // Prevent duplicate initial fetch in React 18 StrictMode during development
    if (process.env.NODE_ENV === 'development') {
      if (!hasLoadedOnceRef.current) {
        hasLoadedOnceRef.current = true;
        loadData();
      }
      return;
    }
    loadData();
  }, [loadData]);

  return {
    data,
    loading,
    error,
    total,
    totalPages,
    query,
    updateQuery,
    refresh,
    setData
  };
}

export default useAdminData;
