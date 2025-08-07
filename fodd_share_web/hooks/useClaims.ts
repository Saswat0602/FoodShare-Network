import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import claimsService from '../services/claimsService';
import { 
  Claim, 
  CreateClaimDto, 
  UpdateClaimDto, 
  ClaimFilters, 
  ClaimStats,
  ClaimAction 
} from '../types';

export const useClaims = () => {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<ClaimStats | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const user = useSelector((state: RootState) => state.auth.user);

  // Fetch user claims
  const fetchClaims = useCallback(async (filters?: ClaimFilters) => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const response = await claimsService.getUserClaims(filters);
      setClaims(response);
      
      // Update pagination if provided
      if (filters?.page) {
        setPagination(prev => ({
          ...prev,
          page: filters.page!,
        }));
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch claims');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch claim statistics
  const fetchStats = useCallback(async () => {
    if (!user) return;

    try {
      const response = await claimsService.getClaimStats();
      setStats(response);
    } catch (err: any) {
      console.error('Error fetching claim stats:', err);
    }
  }, [user]);

  // Create new claim
  const createClaim = useCallback(async (claimData: CreateClaimDto): Promise<Claim | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const newClaim = await claimsService.createClaim(claimData);
      setClaims(prev => [newClaim, ...prev]);
      return newClaim;
    } catch (err: any) {
      setError(err.message || 'Failed to create claim');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Update claim
  const updateClaim = useCallback(async (id: string, updateData: UpdateClaimDto): Promise<Claim | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const updatedClaim = await claimsService.updateClaim(id, updateData);
      setClaims(prev => prev.map(claim => 
        claim.id === id ? updatedClaim : claim
      ));
      return updatedClaim;
    } catch (err: any) {
      setError(err.message || 'Failed to update claim');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Confirm claim
  const confirmClaim = useCallback(async (id: string, updateData: UpdateClaimDto): Promise<Claim | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const confirmedClaim = await claimsService.confirmClaim(id, updateData);
      setClaims(prev => prev.map(claim => 
        claim.id === id ? confirmedClaim : claim
      ));
      return confirmedClaim;
    } catch (err: any) {
      setError(err.message || 'Failed to confirm claim');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Cancel claim
  const cancelClaim = useCallback(async (id: string, reason: string): Promise<Claim | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const cancelledClaim = await claimsService.cancelClaim(id, reason);
      setClaims(prev => prev.map(claim => 
        claim.id === id ? cancelledClaim : claim
      ));
      return cancelledClaim;
    } catch (err: any) {
      setError(err.message || 'Failed to cancel claim');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Complete claim
  const completeClaim = useCallback(async (id: string): Promise<Claim | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const completedClaim = await claimsService.completeClaim(id);
      setClaims(prev => prev.map(claim => 
        claim.id === id ? completedClaim : claim
      ));
      return completedClaim;
    } catch (err: any) {
      setError(err.message || 'Failed to complete claim');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Search claims
  const searchClaims = useCallback(async (query: string, filters?: ClaimFilters): Promise<Claim[]> => {
    if (!user) return [];

    setLoading(true);
    setError(null);

    try {
      const results = await claimsService.searchClaims(query, filters);
      return results;
    } catch (err: any) {
      setError(err.message || 'Failed to search claims');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Get claim actions
  const getClaimActions = useCallback(async (id: string): Promise<ClaimAction[]> => {
    if (!user) return [];

    try {
      const actions = await claimsService.getClaimActions(id);
      return actions;
    } catch (err: any) {
      console.error('Error fetching claim actions:', err);
      return [];
    }
  }, [user]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Refresh claims
  const refreshClaims = useCallback(async () => {
    await fetchClaims();
    await fetchStats();
  }, [fetchClaims, fetchStats]);

  // Load initial data
  useEffect(() => {
    if (user) {
      fetchClaims();
      fetchStats();
    }
  }, [user, fetchClaims, fetchStats]);

  return {
    claims,
    loading,
    error,
    stats,
    pagination,
    fetchClaims,
    createClaim,
    updateClaim,
    confirmClaim,
    cancelClaim,
    completeClaim,
    searchClaims,
    getClaimActions,
    clearError,
    refreshClaims,
  };
}; 