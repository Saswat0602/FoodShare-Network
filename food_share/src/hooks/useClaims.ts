import { useState, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import claimsService, {
  Claim,
  ClaimsResponse,
  ClaimFilters,
  CreateClaimData,
  ClaimStats,
  ClaimTimeline,
} from '../services/claimsService';
import { RootState } from '../redux/store';

export const useClaims = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [currentClaim, setCurrentClaim] = useState<Claim | null>(null);
  const [stats, setStats] = useState<ClaimStats | null>(null);
  const [timeline, setTimeline] = useState<ClaimTimeline[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  // Get all claims
  const getClaims = useCallback(async (filters: ClaimFilters = {}): Promise<Claim[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.getClaims(filters);
      setClaims(response.claims);
      setPagination(response.pagination);
      return response.claims;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get claims';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get claim by ID
  const getClaimById = useCallback(async (id: string): Promise<Claim> => {
    setLoading(true);
    setError(null);
    try {
      const claim = await claimsService.getClaimById(id);
      setCurrentClaim(claim);
      return claim;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get claim';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create claim
  const createClaim = useCallback(async (claimData: CreateClaimData): Promise<Claim> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const claim = await claimsService.createClaim(claimData);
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
  const confirmClaim = useCallback(async (id: string): Promise<Claim> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedClaim = await claimsService.confirmClaim(id);
      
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
  const cancelClaim = useCallback(async (id: string, reason?: string): Promise<Claim> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedClaim = await claimsService.cancelClaim(id, reason);
      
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
  const completeClaim = useCallback(async (id: string): Promise<Claim> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedClaim = await claimsService.completeClaim(id);
      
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
  const getClaimTimeline = useCallback(async (id: string): Promise<ClaimTimeline[]> => {
    setLoading(true);
    setError(null);
    try {
      const claimTimeline = await claimsService.getClaimTimeline(id);
      setTimeline(claimTimeline);
      return claimTimeline;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get claim timeline';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get claim statistics
  const getClaimStats = useCallback(async (): Promise<ClaimStats> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const claimStats = await claimsService.getClaimStats();
      setStats(claimStats);
      return claimStats;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get claim stats';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get claim trends
  const getClaimTrends = useCallback(async (timeRange: string = '30d'): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      const trends = await claimsService.getClaimTrends(timeRange);
      return trends;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get claim trends';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user's claims
  const getMyClaims = useCallback(async (filters: {
    page?: number;
    limit?: number;
    status?: string;
  } = {}): Promise<Claim[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.getMyClaims(filters);
      setClaims(response.claims);
      setPagination(response.pagination);
      return response.claims;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get my claims';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Search claims
  const searchClaims = useCallback(async (query: string, filters: ClaimFilters = {}): Promise<Claim[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.searchClaims(query, filters);
      setClaims(response.claims);
      setPagination(response.pagination);
      return response.claims;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to search claims';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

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