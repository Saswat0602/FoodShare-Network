'use client';

import { useState, useCallback } from 'react';
import { completeAdminService } from '../../services/completeAdminService';
import {
  AdminDonationQuery,
  AdminClaimQuery,
  AdminRatingQuery,
  AdminDonation,
  AdminClaim,
  AdminRating
} from '../../types/admin';
import useAdminData from './useAdminData';

export interface UseAdminContentReturn {
  // Donations
  donations: AdminDonation[];
  donationsLoading: boolean;
  donationsError: string | null;
  donationsTotal: number;
  donationsTotalPages: number;
  donationsQuery: AdminDonationQuery;
  updateDonationsQuery: (updates: Partial<AdminDonationQuery>) => void;
  refreshDonations: () => void;
  deleteDonation: (donationId: string, reason: string) => Promise<void>;
  
  // Claims
  claims: AdminClaim[];
  claimsLoading: boolean;
  claimsError: string | null;
  claimsTotal: number;
  claimsTotalPages: number;
  claimsQuery: AdminClaimQuery;
  updateClaimsQuery: (updates: Partial<AdminClaimQuery>) => void;
  refreshClaims: () => void;
  deleteClaim: (claimId: string, reason: string) => Promise<void>;
  
  // Ratings
  ratings: AdminRating[];
  ratingsLoading: boolean;
  ratingsError: string | null;
  ratingsTotal: number;
  ratingsTotalPages: number;
  ratingsQuery: AdminRatingQuery;
  updateRatingsQuery: (updates: Partial<AdminRatingQuery>) => void;
  refreshRatings: () => void;
  deleteRating: (ratingId: string, reason: string) => Promise<void>;
  flagRating: (ratingId: string, flagReason: string) => Promise<void>;
  
  // Action states
  actionLoading: boolean;
  actionError: string | null;
}

export function useAdminContent(): UseAdminContentReturn {
  // Donations data
  const donationsData = useAdminData<AdminDonation, AdminDonationQuery>({
    fetchFn: async (query) => {
      const res = await completeAdminService.getDonations(query);
      return { data: res.data ?? res.donations, total: res.total, totalPages: res.totalPages };
    },
    initialQuery: { page: 1, limit: 10 }
  });

  // Claims data
  const claimsData = useAdminData<AdminClaim, AdminClaimQuery>({
    fetchFn: async (query) => {
      const res = await completeAdminService.getClaims(query);
      return { data: res.data ?? res.claims, total: res.total, totalPages: res.totalPages };
    },
    initialQuery: { page: 1, limit: 10 }
  });

  // Ratings data
  const ratingsData = useAdminData<AdminRating, AdminRatingQuery>({
    fetchFn: async (query) => {
      const res = await completeAdminService.getRatings(query);
      return { data: res.data ?? res.ratings, total: res.total, totalPages: res.totalPages };
    },
    initialQuery: { page: 1, limit: 10 }
  });

  // Action states
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Delete donation
  const deleteDonation = useCallback(async (donationId: string, reason: string) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      await completeAdminService.deleteDonation(donationId, reason);
      donationsData.refresh();
    } catch (error) {
      console.error('Failed to delete donation:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to delete donation');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [donationsData]);

  // Delete claim
  const deleteClaim = useCallback(async (claimId: string, reason: string) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      await completeAdminService.deleteClaim(claimId, reason);
      claimsData.refresh();
    } catch (error) {
      console.error('Failed to delete claim:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to delete claim');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [claimsData]);

  // Delete rating
  const deleteRating = useCallback(async (ratingId: string, reason: string) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      await completeAdminService.deleteRating(ratingId, reason);
      ratingsData.refresh();
    } catch (error) {
      console.error('Failed to delete rating:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to delete rating');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [ratingsData]);

  // Flag rating
  const flagRating = useCallback(async (ratingId: string, flagReason: string) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      await completeAdminService.flagRating(ratingId, flagReason);
      ratingsData.refresh();
    } catch (error) {
      console.error('Failed to flag rating:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to flag rating');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [ratingsData]);

  return {
    // Donations
    donations: donationsData.data,
    donationsLoading: donationsData.loading,
    donationsError: donationsData.error,
    donationsTotal: donationsData.total,
    donationsTotalPages: donationsData.totalPages,
    donationsQuery: donationsData.query,
    updateDonationsQuery: donationsData.updateQuery,
    refreshDonations: donationsData.refresh,
    deleteDonation,
    
    // Claims
    claims: claimsData.data,
    claimsLoading: claimsData.loading,
    claimsError: claimsData.error,
    claimsTotal: claimsData.total,
    claimsTotalPages: claimsData.totalPages,
    claimsQuery: claimsData.query,
    updateClaimsQuery: claimsData.updateQuery,
    refreshClaims: claimsData.refresh,
    deleteClaim,
    
    // Ratings
    ratings: ratingsData.data,
    ratingsLoading: ratingsData.loading,
    ratingsError: ratingsData.error,
    ratingsTotal: ratingsData.total,
    ratingsTotalPages: ratingsData.totalPages,
    ratingsQuery: ratingsData.query,
    updateRatingsQuery: ratingsData.updateQuery,
    refreshRatings: ratingsData.refresh,
    deleteRating,
    flagRating,
    
    // Action states
    actionLoading,
    actionError
  };
}

export default useAdminContent;
