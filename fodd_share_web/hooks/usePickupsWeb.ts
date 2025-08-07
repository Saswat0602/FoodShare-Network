import { useState, useCallback } from 'react';
import pickupService from '../services/pickupService';

export const usePickupsWeb = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create pickup
  const createPickup = useCallback(async (pickupData: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.createPickup(pickupData);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to create pickup.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get pickup by ID
  const getPickupById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.getPickupById(id);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch pickup.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update pickup
  const updatePickup = useCallback(async (id: string, updateData: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.updatePickup(id, updateData);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update pickup.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete pickup
  const deletePickup = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await pickupService.deletePickup(id);
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to delete pickup.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user pickups
  const getUserPickups = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.getUserPickups(userId);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch user pickups.';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get pickups for a donation
  const getDonationPickups = useCallback(async (donationId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.getDonationPickups(donationId);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch donation pickups.';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Assign pickup
  const assignPickup = useCallback(async (pickupId: string, assigneeId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.assignPickup(pickupId, assigneeId);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to assign pickup.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Complete pickup
  const completePickup = useCallback(async (pickupId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.completePickup(pickupId);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to complete pickup.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    createPickup,
    getPickupById,
    updatePickup,
    deletePickup,
    getUserPickups,
    getDonationPickups,
    assignPickup,
    completePickup,
    clearError: () => setError(null),
  };
}; 