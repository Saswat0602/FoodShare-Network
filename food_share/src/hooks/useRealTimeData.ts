import { useState, useEffect, useCallback } from 'react';
import realTimeService from '../services/realTimeService';
import { 
  RealTimeActivity, 
  RealTimeAnalytics, 
  RealTimeAchievement, 
  RealTimeBadge, 
  RealTimeStreak,
  RealTimeImpactStat 
} from '../types';

export const useRealTimeData = () => {
  const [activities, setActivities] = useState<RealTimeActivity[]>([]);
  const [analytics, setAnalytics] = useState<RealTimeAnalytics | null>(null);
  const [achievements, setAchievements] = useState<RealTimeAchievement[]>([]);
  const [badges, setBadges] = useState<RealTimeBadge[]>([]);
  const [streaks, setStreaks] = useState<RealTimeStreak[]>([]);
  const [impactStats, setImpactStats] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all real-time data
  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [
        activitiesData,
        analyticsData,
        achievementsData,
        badgesData,
        streaksData,
        impactStatsData
      ] = await Promise.all([
        realTimeService.getRealTimeActivities(),
        realTimeService.getRealTimeAnalytics(),
        realTimeService.getRealTimeAchievements(),
        realTimeService.getRealTimeBadges(),
        realTimeService.getRealTimeStreaks(),
        realTimeService.getRealTimeImpactStats(30)
      ]);

      setActivities(activitiesData);
      setAnalytics(analyticsData);
      setAchievements(achievementsData);
      setBadges(badgesData);
      setStreaks(streaksData);
      setImpactStats(impactStatsData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch real-time data');
      console.error('Error fetching real-time data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch activities only
  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const activitiesData = await realTimeService.getRealTimeActivities();
      setActivities(activitiesData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch activities');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch analytics only
  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const analyticsData = await realTimeService.getRealTimeAnalytics();
      setAnalytics(analyticsData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch achievements and badges
  const fetchGamificationData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [achievementsData, badgesData, streaksData] = await Promise.all([
        realTimeService.getRealTimeAchievements(),
        realTimeService.getRealTimeBadges(),
        realTimeService.getRealTimeStreaks()
      ]);
      setAchievements(achievementsData);
      setBadges(badgesData);
      setStreaks(streaksData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch gamification data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch impact stats
  const fetchImpactStats = useCallback(async (days: number = 30) => {
    try {
      setLoading(true);
      setError(null);
      const impactStatsData = await realTimeService.getRealTimeImpactStats(days);
      setImpactStats(impactStatsData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch impact stats');
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh all data
  const refreshData = useCallback(async () => {
    await fetchAllData();
  }, [fetchAllData]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    // Call service functions directly to prevent infinite loop
    realTimeService.getRealTimeActivities().then(setActivities).catch(console.error);
    realTimeService.getRealTimeAnalytics().then(setAnalytics).catch(console.error);
    realTimeService.getRealTimeAchievements().then(setAchievements).catch(console.error);
    realTimeService.getRealTimeBadges().then(setBadges).catch(console.error);
    realTimeService.getRealTimeStreaks().then(setStreaks).catch(console.error);
    realTimeService.getRealTimeImpactStats(30).then(setImpactStats).catch(console.error);
    
    const interval = setInterval(() => {
      // Only refresh activities frequently
      realTimeService.getRealTimeActivities().then(setActivities).catch(console.error);
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []); // No dependencies to prevent infinite loop

  return {
    // Data
    activities,
    analytics,
    achievements,
    badges,
    streaks,
    impactStats,
    
    // State
    loading,
    error,
    
    // Actions
    fetchAllData,
    fetchActivities,
    fetchAnalytics,
    fetchGamificationData,
    fetchImpactStats,
    refreshData,
    clearError
  };
}; 