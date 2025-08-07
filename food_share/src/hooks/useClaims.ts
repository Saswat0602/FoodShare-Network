import { useState, useEffect, useCallback } from 'react';
import claimsService, { ClaimsResponse, ClaimStats } from '../services/claimsService';
import { Claim } from '../types/claims';

export const useClaims = () => {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const fetchUserClaims = useCallback(async (
    role: 'claimant' | 'donor',
    filters: {
      page?: number;
      limit?: number;
      status?: string;
    } = {}
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response: ClaimsResponse = await claimsService.getUserClaims(role, filters);
      setClaims(response.claims);
      setPagination(response.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch claims');
      console.error('Error fetching claims:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const getClaimById = useCallback(async (id: string): Promise<Claim | null> => {
    try {
      const response = await claimsService.getClaimById(id);
      return response.claim;
    } catch (err: any) {
      console.error('Error fetching claim by ID:', err);
      return null;
    }
  }, []);

  const createClaim = useCallback(async (claimData: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.createClaim(claimData);
      // Refresh the claims list
      await fetchUserClaims('claimant');
      return response.claim;
    } catch (err: any) {
      setError(err.message || 'Failed to create claim');
      console.error('Error creating claim:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchUserClaims]);

  const confirmClaim = useCallback(async (
    claimId: string,
    updateData: {
      confirmedQuantity?: number;
      scheduledPickupTime?: string;
      notes?: string;
    }
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.confirmClaim(claimId, updateData);
      // Update the claim in the list
      setClaims(prev => 
        prev.map(c => c.id === claimId ? response.claim : c)
      );
      return response.claim;
    } catch (err: any) {
      setError(err.message || 'Failed to confirm claim');
      console.error('Error confirming claim:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const cancelClaim = useCallback(async (claimId: string, reason: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.cancelClaim(claimId, reason);
      // Update the claim in the list
      setClaims(prev => 
        prev.map(c => c.id === claimId ? response.claim : c)
      );
      return response.claim;
    } catch (err: any) {
      setError(err.message || 'Failed to cancel claim');
      console.error('Error cancelling claim:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const completeClaim = useCallback(async (claimId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.completeClaim(claimId);
      // Update the claim in the list
      setClaims(prev => 
        prev.map(c => c.id === claimId ? response.claim : c)
      );
      return response.claim;
    } catch (err: any) {
      setError(err.message || 'Failed to complete claim');
      console.error('Error completing claim:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getClaimStats = useCallback(async (): Promise<ClaimStats | null> => {
    try {
      return await claimsService.getClaimStats();
    } catch (err: any) {
      console.error('Error fetching claim stats:', err);
      return null;
    }
  }, []);

  const getClaimTimeline = useCallback(async (claimId: string): Promise<any[]> => {
    try {
      return await claimsService.getClaimTimeline(claimId);
    } catch (err: any) {
      console.error('Error fetching claim timeline:', err);
      return [];
    }
  }, []);

  // Load initial claims as claimant
  useEffect(() => {
    fetchUserClaims('claimant');
  }, [fetchUserClaims]);

  return {
    claims,
    loading,
    error,
    pagination,
    fetchUserClaims,
    getClaimById,
    createClaim,
    confirmClaim,
    cancelClaim,
    completeClaim,
    getClaimStats,
    getClaimTimeline,
    clearError: () => setError(null),
  };
}; 