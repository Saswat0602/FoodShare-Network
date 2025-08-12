import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import {
  fetchClaims,
  fetchClaimById,
  createClaim,
  updateClaim,
  confirmClaim,
  cancelClaim,
  completeClaim,
  fetchClaimStats,
  searchClaims,
  setFilters,
  clearFilters,
  setSelectedClaim,
  clearError,
} from '../redux/slices/claimsSlice';
import { ClaimFilters, CreateClaimDto, UpdateClaimDto } from '../types';

export const useClaims = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    claims,
    filteredClaims,
    selectedClaim,
    filters,
    stats,
    isLoading,
    error,
    pagination,
  } = useSelector((state: RootState) => state.claims);

  // Fetch claims with filters
  const getClaims = useCallback((filters?: ClaimFilters) => {
    dispatch(fetchClaims(filters || {}));
  }, [dispatch]);

  // Get claim by ID
  const getClaimById = useCallback((id: string) => {
    dispatch(fetchClaimById(id));
  }, [dispatch]);

  // Create new claim
  const createNewClaim = useCallback((claimData: CreateClaimDto) => {
    return dispatch(createClaim(claimData));
  }, [dispatch]);

  // Update existing claim
  const updateExistingClaim = useCallback((id: string, updateData: UpdateClaimDto) => {
    return dispatch(updateClaim({ id, updateData }));
  }, [dispatch]);

  // Confirm claim
  const confirmExistingClaim = useCallback((id: string, updateData: UpdateClaimDto) => {
    return dispatch(confirmClaim({ id, updateData }));
  }, [dispatch]);

  // Cancel claim
  const cancelExistingClaim = useCallback((id: string, reason: string) => {
    return dispatch(cancelClaim({ id, reason }));
  }, [dispatch]);

  // Complete claim
  const completeExistingClaim = useCallback((id: string) => {
    return dispatch(completeClaim(id));
  }, [dispatch]);

  // Get claim statistics
  const getClaimStats = useCallback(() => {
    dispatch(fetchClaimStats());
  }, [dispatch]);

  // Search claims
  const searchForClaims = useCallback((query: string, filters?: ClaimFilters) => {
    dispatch(searchClaims({ query, filters }));
  }, [dispatch]);

  // Set filters
  const applyFilters = useCallback((newFilters: ClaimFilters) => {
    dispatch(setFilters(newFilters));
  }, [dispatch]);

  // Clear filters
  const resetFilters = useCallback(() => {
    dispatch(clearFilters());
  }, [dispatch]);

  // Set selected claim
  const selectClaim = useCallback((claim: any) => {
    dispatch(setSelectedClaim(claim));
  }, [dispatch]);

  // Clear error
  const clearClaimsError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Auto-fetch claims on mount
  useEffect(() => {
    if (claims.length === 0 && !isLoading) {
      // Call dispatch directly instead of using getClaims to prevent infinite loop
      dispatch(fetchClaims({}));
    }
  }, [claims.length, isLoading, dispatch]); // Remove getClaims dependency

  return {
    // State
    claims,
    filteredClaims,
    selectedClaim,
    filters,
    stats,
    isLoading,
    error,
    pagination,

    // Actions
    getClaims,
    getClaimById,
    createNewClaim,
    updateExistingClaim,
    confirmExistingClaim,
    cancelExistingClaim,
    completeExistingClaim,
    getClaimStats,
    searchForClaims,
    applyFilters,
    resetFilters,
    selectClaim,
    clearClaimsError,
  };
};

export default useClaims;