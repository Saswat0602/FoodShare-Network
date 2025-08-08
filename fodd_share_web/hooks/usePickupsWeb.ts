import { useState, useCallback } from 'react';
import pickupService from '../services/pickupService';
import { PickupFilters, PickupAssignment } from '../types';

export const usePickupsWeb = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get pickup assignments
  const getPickupAssignments = useCallback(async (filters?: PickupFilters) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.getPickupAssignments(filters);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch pickup assignments.';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get pickup assignment by ID
  const getPickupAssignmentById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.getPickupAssignmentById(id);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch pickup assignment.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Accept pickup assignment
  const acceptPickup = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.acceptPickup(id);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to accept pickup.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Start pickup journey
  const startPickup = useCallback(async (id: string, location: { latitude: number; longitude: number }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.startPickup(id, location);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to start pickup.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Complete pickup
  const completePickup = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.completePickup(id);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to complete pickup.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update pickup assignment
  const updatePickupAssignment = useCallback(async (id: string, updateData: Partial<PickupAssignment>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.updatePickupAssignment(id, updateData);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update pickup assignment.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get pickup statistics
  const getPickupStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.getPickupStats();
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch pickup stats.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Search pickup assignments
  const searchPickupAssignments = useCallback(async (query: string, filters?: PickupFilters) => {
    setLoading(true);
    setError(null);
    try {
      const response = await pickupService.searchPickupAssignments(query, filters);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to search pickup assignments.';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    getPickupAssignments,
    getPickupAssignmentById,
    acceptPickup,
    startPickup,
    completePickup,
    updatePickupAssignment,
    getPickupStats,
    searchPickupAssignments,
    clearError: () => setError(null),
  };
}; 