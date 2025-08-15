import { useState, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Claim, ClaimFilters, ClaimStats } from '../types';
import { 
  useGetClaimsQuery,
  useGetClaimByIdQuery,
  useCreateClaimMutation,
  useUpdateClaimMutation,
  useConfirmClaimMutation,
  useCancelClaimMutation,
  useCompleteClaimMutation,
  useGetClaimStatsQuery,
} from '../redux/services/api';
import { RootState } from '../redux/store';

export const useClaims = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [currentClaim, setCurrentClaim] = useState<Claim | null>(null);
  const [stats, setStats] = useState<ClaimStats | null>(null);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  // Get all claims
  const getClaims = useCallback(async (_filters: ClaimFilters = {}): Promise<Claim[]> => {
    const { data } = useGetClaimsQuery(_filters, { refetchOnMountOrArgChange: true });
    const list = data ?? [];
    setClaims(list);
    return list;
  }, []);

  // Get claim by ID
  const getClaimById = useCallback(async (id: string): Promise<Claim> => {
    const { data } = useGetClaimByIdQuery(id, { refetchOnMountOrArgChange: true });
    if (data) setCurrentClaim(data);
    return data as Claim;
  }, []);

  // Create claim
  const [createClaimMutation] = useCreateClaimMutation();
  const createClaim = useCallback(async (claimData: any): Promise<Claim> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const claim = await createClaimMutation(claimData).unwrap();
      // Add to current claims list
      setClaims(prev => [claim, ...prev]);
      return claim;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to create claim';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Confirm claim
  const [confirmClaimMutation] = useConfirmClaimMutation();
  const confirmClaim = useCallback(async (id: string): Promise<Claim> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedClaim = await confirmClaimMutation({ id, data: {} as any }).unwrap();
      
      // Update in current claims list
      setClaims(prev => 
        prev.map(claim => 
          claim.id === id ? updatedClaim : claim
        )
      );
      
      // Update current claim if it's the one being updated
      if (currentClaim?.id === id) {
        setCurrentClaim(updatedClaim);
      }
      
      return updatedClaim;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to confirm claim';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id, currentClaim?.id]);

  // Cancel claim
  const [cancelClaimMutation] = useCancelClaimMutation();
  const cancelClaim = useCallback(async (id: string, reason?: string): Promise<Claim> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedClaim = await cancelClaimMutation({ id, reason: reason || '' }).unwrap();
      
      // Update in current claims list
      setClaims(prev => 
        prev.map(claim => 
          claim.id === id ? updatedClaim : claim
        )
      );
      
      // Update current claim if it's the one being updated
      if (currentClaim?.id === id) {
        setCurrentClaim(updatedClaim);
      }
      
      return updatedClaim;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to cancel claim';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id, currentClaim?.id]);

  // Complete claim
  const [completeClaimMutation] = useCompleteClaimMutation();
  const completeClaim = useCallback(async (id: string): Promise<Claim> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedClaim = await completeClaimMutation(id).unwrap();
      
      // Update in current claims list
      setClaims(prev => 
        prev.map(claim => 
          claim.id === id ? updatedClaim : claim
        )
      );
      
      // Update current claim if it's the one being updated
      if (currentClaim?.id === id) {
        setCurrentClaim(updatedClaim);
      }
      
      return updatedClaim;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to complete claim';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id, currentClaim?.id]);

  // Get claim timeline
  const getClaimTimeline = useCallback(async (_id: string): Promise<any[]> => {
    // Not yet in API; return empty for now
    setTimeline([]);
    return [];
  }, []);

  // Get claim statistics
  const { data: statsData } = useGetClaimStatsQuery();
  const getClaimStats = useCallback(async (): Promise<ClaimStats> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      if (statsData) setStats(statsData);
      return statsData as ClaimStats;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get claim stats';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get claim trends
  const getClaimTrends = useCallback(async (_timeRange: string = '30d'): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      return {};
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get claim trends';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user's claims
  const getMyClaims = useCallback(async (_filters: { page?: number; limit?: number; status?: string } = {}): Promise<Claim[]> => {
    // Not implemented in RTK Query yet; return current list
    return claims;
  }, [claims]);

  // Search claims
  const searchClaims = useCallback(async (_query: string, _filters: ClaimFilters = {}): Promise<Claim[]> => {
    // Not implemented in RTK Query yet; return current list
    return claims;
  }, [claims]);

  // Load initial data
  useEffect(() => {
    if (user?.id) {
      getClaimStats();
    }
  }, [user?.id, getClaimStats]);

  return {
    // Data
    claims,
    currentClaim,
    stats,
    timeline,
    pagination,
    
    // Actions
    getClaims,
    getClaimById,
    createClaim,
    confirmClaim,
    cancelClaim,
    completeClaim,
    getClaimTimeline,
    getClaimStats,
    getClaimTrends,
    getMyClaims,
    searchClaims,
    
    // State
    loading,
    error,
    clearError: () => setError(null),
  };
};