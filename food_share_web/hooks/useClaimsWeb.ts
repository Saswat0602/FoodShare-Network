import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import claimsService from '../services/claimsService';
import {
  fetchClaims,
  createClaim,
  updateClaim,
  deleteClaim,
  fetchClaimById,
  fetchUserClaims,
  fetchDonationClaims,
  approveClaim,
  rejectClaim,
  cancelClaim,
  clearError,
} from '../redux/slices/claimsSlice';
import { CreateClaimDto, UpdateClaimDto } from '../types/claims';

export const useClaimsWeb = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { claims, selectedClaim, isLoading, error } = useSelector(
    (state: RootState) => state.claims
  );

  // Create claim
  const createNewClaim = useCallback(
    async (claimData: CreateClaimDto) => {
      return dispatch(createClaim(claimData));
    },
    [dispatch]
  );

  // Get claim by ID
  const getClaim = useCallback(
    async (id: string) => {
      return dispatch(fetchClaimById(id));
    },
    [dispatch]
  );

  // Update claim
  const updateClaimById = useCallback(
    async (id: string, updateData: UpdateClaimDto) => {
      return dispatch(updateClaim({ id, updateData }));
    },
    [dispatch]
  );

  // Delete claim
  const deleteClaimById = useCallback(
    async (id: string) => {
      return dispatch(deleteClaim(id));
    },
    [dispatch]
  );

  // Get user's claims
  const getMyClaims = useCallback(
    async (filters?: Record<string, unknown>) => {
      return dispatch(fetchUserClaims(filters || {}));
    },
    [dispatch]
  );

  // Get claims for a donation
  const getClaimsForDonation = useCallback(
    async (donationId: string) => {
      return dispatch(fetchDonationClaims(donationId));
    },
    [dispatch]
  );

  // Accept claim
  const acceptClaimById = useCallback(
    async (claimId: string) => {
      return dispatch(approveClaim(claimId));
    },
    [dispatch]
  );

  // Reject claim
  const rejectClaimById = useCallback(
    async (claimId: string, reason?: string) => {
      return dispatch(rejectClaim({ claimId, reason: reason || 'No reason provided' }));
    },
    [dispatch]
  );

  // Complete claim
  const completeClaimById = useCallback(
    async (claimId: string) => {
      return dispatch(cancelClaim({ claimId, reason: 'Completed' }));
    },
    [dispatch]
  );

  // Get all claims (service call only)
  const getAllClaims = useCallback(
    async (filters?: Record<string, unknown>) => {
      try {
        return await claimsService.getUserClaims(filters as any);
      } catch (error: any) {
        console.error('Error getting all claims:', error);
        throw error;
      }
    },
    []
  );

  // Get claim statistics (service call only)
  const getClaimStats = useCallback(async () => {
    try {
      return await claimsService.getClaimStats();
    } catch (error: any) {
      console.error('Error getting claim stats:', error);
      throw error;
    }
  }, []);

  // Clear error
  const clearClaimError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    // State
    claims,
    currentClaim: selectedClaim,
    isLoading,
    error,
    loading: isLoading, // Alias for backward compatibility

    // Redux actions
    createClaim: createNewClaim,
    getClaimById: getClaim,
    updateClaim: updateClaimById,
    deleteClaim: deleteClaimById,
    getUserClaims: getMyClaims,
    getDonationClaims: getClaimsForDonation,
    acceptClaim: acceptClaimById,
    rejectClaim: rejectClaimById,
    completeClaim: completeClaimById,

    // Service calls
    getAllClaims,
    getClaimStats,

    // Utility actions
    clearError: clearClaimError,
  };
}; 