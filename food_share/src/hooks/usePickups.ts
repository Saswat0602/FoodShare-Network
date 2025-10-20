import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import pickupService from '../services/pickupService';
 
import { logger } from '../utils/logger';
import { PickupAssignment, 
  PickupLocation, 
  PickupLog, 
  CreatePickupLogDto, 
  PickupFilters,
  PickupStats 
} from '../types';

export const usePickups = () => {
  const [pickups, setPickups] = useState<PickupAssignment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<PickupStats | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const user = useSelector((state: RootState) => state.auth.user);

  // Fetch pickup assignments
  const fetchPickups = useCallback(async (filters?: PickupFilters) => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const response = await pickupService.getPickupAssignments(filters);
      setPickups(response);
      
      // Update pagination if provided
      if (filters?.page) {
        setPagination(prev => ({
          ...prev,
          page: filters.page!,
        }));
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch pickup assignments');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch pickup statistics
  const fetchStats = useCallback(async () => {
    if (!user) return;

    try {
      const response = await pickupService.getPickupStats();
      setStats(response);
    } catch (err: any) {
      logger.error('Error fetching pickup stats:', err);
    }
  }, [user]);

  // Accept pickup assignment
  const acceptPickup = useCallback(async (id: string): Promise<PickupAssignment | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const updatedPickup = await pickupService.acceptPickup(id);
      setPickups(prev => prev.map(pickup => 
        pickup.id === id ? updatedPickup : pickup
      ));
      return updatedPickup;
    } catch (err: any) {
      setError(err.message || 'Failed to accept pickup');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Start pickup journey
  const startPickup = useCallback(async (id: string, location: { latitude: number; longitude: number }): Promise<PickupAssignment | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const updatedPickup = await pickupService.startPickup(id, location);
      setPickups(prev => prev.map(pickup => 
        pickup.id === id ? updatedPickup : pickup
      ));
      return updatedPickup;
    } catch (err: any) {
      setError(err.message || 'Failed to start pickup');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Complete pickup
  const completePickup = useCallback(async (id: string): Promise<PickupAssignment | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const updatedPickup = await pickupService.completePickup(id);
      setPickups(prev => prev.map(pickup => 
        pickup.id === id ? updatedPickup : pickup
      ));
      return updatedPickup;
    } catch (err: any) {
      setError(err.message || 'Failed to complete pickup');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Verify pickup completion
  const verifyPickup = useCallback(async (id: string, verificationData: CreatePickupLogDto): Promise<PickupLog | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const verificationLog = await pickupService.verifyPickup(id, verificationData);
      return verificationLog;
    } catch (err: any) {
      setError(err.message || 'Failed to verify pickup');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Get pickup logs
  const getPickupLogs = useCallback(async (id: string): Promise<PickupLog[]> => {
    if (!user) return [];

    try {
      const logs = await pickupService.getPickupLogs(id);
      return logs;
    } catch (err: any) {
      logger.error('Error fetching pickup logs:', err);
      return [];
    }
  }, [user]);

  // Get pickup locations
  const getPickupLocations = useCallback(async (id: string): Promise<PickupLocation[]> => {
    if (!user) return [];

    try {
      const locations = await pickupService.getPickupLocations(id);
      return locations;
    } catch (err: any) {
      logger.error('Error fetching pickup locations:', err);
      return [];
    }
  }, [user]);

  // Search pickup assignments
  const searchPickups = useCallback(async (query: string, filters?: PickupFilters): Promise<PickupAssignment[]> => {
    if (!user) return [];

    setLoading(true);
    setError(null);

    try {
      const results = await pickupService.searchPickupAssignments(query, filters);
      return results;
    } catch (err: any) {
      setError(err.message || 'Failed to search pickup assignments');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Refresh pickups
  const refreshPickups = useCallback(async () => {
    await fetchPickups();
    await fetchStats();
  }, [fetchPickups, fetchStats]);

  // Load initial data
  useEffect(() => {
    if (user) {
      // Call functions directly instead of using dependencies to prevent infinite loop
      pickupService.getPickupAssignments().then(setPickups).catch((error) => logger.error('Error loading pickups:', error, 'usePickups'));
      pickupService.getPickupStats().then(setStats).catch((error) => logger.error('Error loading pickup stats:', error, 'usePickups'));
    }
  }, [user]); // Only depend on user, not on functions

  return {
    pickups,
    loading,
    error,
    stats,
    pagination,
    fetchPickups,
    acceptPickup,
    startPickup,
    completePickup,
    verifyPickup,
    getPickupLogs,
    getPickupLocations,
    searchPickups,
    clearError,
    refreshPickups,
  };
}; 