import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import pickupService from '../services/pickupService';
import {
  fetchPickups,
  createPickup,
  updatePickupStatus,
  cancelPickup,
  clearError,
} from '../redux/slices/pickupsSlice';
import { PickupAssignment, PickupStatus } from '../types/pickups';

export const usePickupsWeb = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { pickups, currentPickup, isLoading, error } = useSelector(
    (state: RootState) => state.pickups
  );

  // Fetch pickups
  const fetchAllPickups = useCallback(
    async (filters?: Record<string, unknown>) => {
      return dispatch(fetchPickups(filters || {}));
    },
    [dispatch]
  );

  // Create pickup
  const createNewPickup = useCallback(
    async (pickupData: Partial<PickupAssignment> & { id: string }) => {
      return dispatch(createPickup(pickupData));
    },
    [dispatch]
  );

  // Get pickup by ID (service call only)
  const getPickup = useCallback(
    async (id: string) => {
      try {
        return await pickupService.getPickupAssignmentById(id);
      } catch (error: any) {
        console.error('Error getting pickup:', error);
        throw error;
      }
    },
    []
  );

  // Update pickup status
  const updatePickupById = useCallback(
    async (id: string, status: PickupStatus) => {
      return dispatch(updatePickupStatus({ pickupId: id, status }));
    },
    [dispatch]
  );

  // Cancel pickup
  const cancelPickupById = useCallback(
    async (pickupId: string, reason?: string) => {
      return dispatch(cancelPickup({ pickupId, reason }));
    },
    [dispatch]
  );

  // Get user's pickups (service call only)
  const getMyPickups = useCallback(
    async (userId?: string) => {
      try {
        return await pickupService.getPickupAssignments({ volunteerId: userId });
      } catch (error: any) {
        console.error('Error getting user pickups:', error);
        throw error;
      }
    },
    []
  );

  // Get donation pickups (service call only)
  const getPickupsForDonation = useCallback(
    async (donationId: string) => {
      try {
        // Use search filter to find pickups related to the donation
        return await pickupService.getPickupAssignments({ search: donationId });
      } catch (error: any) {
        console.error('Error getting donation pickups:', error);
        throw error;
      }
    },
    []
  );

  // Accept pickup (service call only)
  const acceptPickupById = useCallback(
    async (pickupId: string) => {
      try {
        return await pickupService.updatePickupAssignment(pickupId, { status: 'ACCEPTED' });
      } catch (error: any) {
        console.error('Error accepting pickup:', error);
        throw error;
      }
    },
    []
  );

  // Reject pickup (service call only)
  const rejectPickupById = useCallback(
    async (pickupId: string, reason?: string) => {
      try {
        return await pickupService.updatePickupAssignment(pickupId, { 
          status: 'CANCELLED'
        });
      } catch (error: any) {
        console.error('Error rejecting pickup:', error);
        throw error;
      }
    },
    []
  );

  // Complete pickup (service call only)
  const completePickupById = useCallback(
    async (pickupId: string) => {
      try {
        return await pickupService.updatePickupAssignment(pickupId, { status: 'COMPLETED' });
      } catch (error: any) {
        console.error('Error completing pickup:', error);
        throw error;
      }
    },
    []
  );

  // Get pickup statistics (service call only)
  const getPickupStats = useCallback(async () => {
    try {
      return await pickupService.getPickupStats();
    } catch (error: any) {
      console.error('Error getting pickup stats:', error);
      throw error;
    }
  }, []);



  // Clear error
  const clearPickupError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    // State
    pickups,
    currentPickup,
    isLoading,
    error,
    loading: isLoading, // Alias for backward compatibility

    // Redux actions
    fetchPickups: fetchAllPickups,
    createPickup: createNewPickup,
    updatePickupStatus: updatePickupById,
    cancelPickup: cancelPickupById,

    // Service calls
    getPickupById: getPickup,
    getUserPickups: getMyPickups,
    getDonationPickups: getPickupsForDonation,
    acceptPickup: acceptPickupById,
    rejectPickup: rejectPickupById,
    completePickup: completePickupById,
    getPickupStats,

    // Utility actions
    clearError: clearPickupError,
  };
}; 