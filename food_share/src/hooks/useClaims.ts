import { useState, useCallback } from 'react';

import { logger } from '../utils/logger';
import {   Claim, 
  CreateClaimData, 
  UpdateClaimData, 
  ClaimFilters, 
  ClaimAcceptanceData,
  ClaimRejectionData
} from '../types/claims';
import claimsService from '../services/claimsService';

export const useClaims = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback((err: Error) => {
    logger.error('Claims error:', err);
    setError(err.message);
    setIsLoading(false);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Create a new claim
  const createClaim = useCallback(async (claimData: CreateClaimData): Promise<Claim | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await claimsService.createClaim(claimData);
      
      // Server returns the claim directly or wrapped in a claim property
      if (response && response.claim) {
        return response.claim;
      } else {
        throw new Error('Failed to create claim');
      }
    } catch (err) {
      handleError(err as Error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Get user's claims
  const getUserClaims = useCallback(async (
    role: 'claimant' | 'donor' = 'claimant',
    filters: ClaimFilters = {}
  ): Promise<Claim[]> => {
    try {
      setIsLoading(true);
      setError(null);
      
      logger.debug('🔍 useClaims: Fetching claims for role:', { role, filters }, 'useClaims');
      const response = await claimsService.getUserClaims(role, filters);
      
      logger.debug('🔍 useClaims: Server response:', response);
      
      // Server returns { claims: [], pagination: {...} } directly
      if (response && Array.isArray(response.claims)) {
        logger.debug('✅ useClaims: Successfully fetched', response.claims.length, 'claims');
        return response.claims;
      } else {
        logger.error('❌ useClaims: Invalid response format:', response);
        throw new Error('Invalid response format from server');
      }
    } catch (err) {
      logger.error('❌ useClaims: Error fetching claims:', err);
      handleError(err as Error);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Get claim by ID
  const getClaimById = useCallback(async (claimId: string): Promise<Claim | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await claimsService.getClaimById(claimId);
      
      if (response.success) {
        return response.claim;
      } else {
        throw new Error('Failed to fetch claim');
      }
    } catch (err) {
      handleError(err as Error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Update claim
  const updateClaim = useCallback(async (
    claimId: string, 
    updateData: UpdateClaimData
  ): Promise<Claim | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await claimsService.updateClaim(claimId, updateData);
      
      if (response.success) {
        return response.claim;
      } else {
        throw new Error(response.message || 'Failed to update claim');
      }
    } catch (err) {
      handleError(err as Error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Confirm claim (for donor)
  const confirmClaim = useCallback(async (
    claimId: string, 
    acceptanceData: ClaimAcceptanceData
  ): Promise<Claim | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await claimsService.confirmClaim(claimId, acceptanceData);
      
      if (response.success) {
        return response.claim;
      } else {
        throw new Error(response.message || 'Failed to confirm claim');
      }
    } catch (err) {
      handleError(err as Error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Reject claim (for donor)
  const rejectClaim = useCallback(async (
    claimId: string, 
    rejectionData: ClaimRejectionData
  ): Promise<Claim | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await claimsService.rejectClaim(claimId, rejectionData);
      
      if (response.success) {
        return response.claim;
      } else {
        throw new Error(response.message || 'Failed to reject claim');
      }
    } catch (err) {
      handleError(err as Error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Cancel claim (for claimant)
  const cancelClaim = useCallback(async (
    claimId: string, 
    reason: string
  ): Promise<Claim | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await claimsService.cancelClaim(claimId, reason);
      
      if (response.success) {
        return response.claim;
      } else {
        throw new Error(response.message || 'Failed to cancel claim');
      }
    } catch (err) {
      handleError(err as Error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Complete claim (for donor)
  const completeClaim = useCallback(async (claimId: string): Promise<Claim | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await claimsService.completeClaim(claimId);
      
      if (response.success) {
        return response.claim;
      } else {
        throw new Error(response.message || 'Failed to complete claim');
      }
    } catch (err) {
      handleError(err as Error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Get donation claims
  const getDonationClaims = useCallback(async (donationId: string): Promise<Claim[]> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await claimsService.getDonationClaims(donationId);
      
      if (response.success) {
        return response.claims;
      } else {
        throw new Error('Failed to fetch donation claims');
      }
    } catch (err) {
      handleError(err as Error);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  return {
    // State
    isLoading,
    error,
    
    // Actions
    createClaim,
    getUserClaims,
    getClaimById,
    updateClaim,
    confirmClaim,
    rejectClaim,
    cancelClaim,
    completeClaim,
    getDonationClaims,
    clearError,
  };
};