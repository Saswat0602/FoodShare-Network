import { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../redux/store';
import claimsService from '../services/claimsService';
import { CreateClaimDto } from '../types/claims';
import { getErrorMessage } from '../utils/errorUtils';

export const useClaimsWeb = () => {
  // const dispatch = useDispatch<AppDispatch>(); // Commented out as not used
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create claim
  const createClaim = useCallback(async (claimData: CreateClaimDto) => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.createClaim(claimData);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to create claim.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get claim by ID
  const getClaimById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.getClaimById(id);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch claim.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update claim
  const updateClaim = useCallback(async (id: string, updateData: Record<string, unknown>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.updateClaim(id, updateData);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to update claim.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete claim
  const deleteClaim = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await claimsService.deleteClaim(id);
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to delete claim.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user's claims
  const getUserClaims = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.getUserClaims();
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch user claims.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get claims for a donation
  const getDonationClaims = useCallback(async (donationId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.getDonationClaims(donationId);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch donation claims.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Accept claim
  const acceptClaim = useCallback(async (claimId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.acceptClaim(claimId);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to accept claim.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Reject claim
  const rejectClaim = useCallback(async (claimId: string, reason?: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.rejectClaim(claimId, reason || 'No reason provided');
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to reject claim.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Complete claim
  const completeClaim = useCallback(async (claimId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await claimsService.completeClaim(claimId);
      return response;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to complete claim.'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    createClaim,
    getClaimById,
    updateClaim,
    deleteClaim,
    getUserClaims,
    getDonationClaims,
    acceptClaim,
    rejectClaim,
    completeClaim,
    clearError: () => setError(null),
  };
}; 