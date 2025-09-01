import { useState, useEffect, useCallback } from 'react';
import { realTimeService } from '../services/realTimeService';
import { getErrorMessage } from '../utils/errorUtils';
import { 
  RealTimeActivity, 
  RealTimeAnalytics, 
  RealTimeAchievement, 
  RealTimeBadge, 
  RealTimeStreak,
  RealTimeImpactStat,
} from '../types';

export const useRealTimeDataWeb = () => {
  const [activities, setActivities] = useState<RealTimeActivity[]>([]);
  const [analytics, setAnalytics] = useState<RealTimeAnalytics | null>(null);
  const [achievements, setAchievements] = useState<RealTimeAchievement[]>([]);
  const [badges, setBadges] = useState<RealTimeBadge[]>([]);
  const [streaks, setStreaks] = useState<RealTimeStreak[]>([]);
  const [impactStats, setImpactStats] = useState<RealTimeImpactStat[]>([]);
  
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
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch real-time data'));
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
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch activities'));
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
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch analytics'));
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
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch gamification data'));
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
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to fetch impact stats'));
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

  // Set up WebSocket connection for real-time updates (web specific)
  useEffect(() => {
    // Initialize WebSocket connection for real-time updates
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout;

    const connectWebSocket = () => {
      try {
        // Replace with your actual WebSocket endpoint
        const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3000/ws';
        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          console.log('WebSocket connected for real-time data');
          setError(null);
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            
            // Handle different types of real-time updates
            switch (data.type) {
              case 'activity':
                setActivities(prev => [data.payload, ...prev.slice(0, 49)]); // Keep last 50
                break;
              case 'achievement':
                setAchievements(prev => [data.payload, ...prev]);
                break;
              case 'badge':
                setBadges(prev => [data.payload, ...prev]);
                break;
              case 'analytics':
                setAnalytics(data.payload);
                break;
              default:
                console.log('Unknown real-time data type:', data.type);
            }
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          setError('Real-time connection error');
        };

        ws.onclose = () => {
          console.log('WebSocket connection closed');
          // Attempt to reconnect after 5 seconds
          reconnectTimeout = setTimeout(connectWebSocket, 5000);
        };
      } catch (error) {
        console.error('Failed to connect WebSocket:', error);
        // Retry connection after 5 seconds
        reconnectTimeout = setTimeout(connectWebSocket, 5000);
      }
    };

    // Connect WebSocket
    connectWebSocket();

    return () => {
      if (ws) {
        ws.close();
      }
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
    };
  }, []);

  // Auto-refresh data every 30 seconds (fallback for when WebSocket is not available)
  useEffect(() => {
    fetchAllData();
    
    const interval = setInterval(() => {
      fetchActivities(); // Only refresh activities frequently
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [fetchAllData, fetchActivities]);

  // Browser visibility change handling (refresh when tab becomes visible)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        // Tab became visible, refresh data
        fetchActivities();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [fetchActivities]);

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
