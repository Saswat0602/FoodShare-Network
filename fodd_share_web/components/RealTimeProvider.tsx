'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from 'react';

import { useToast } from '@/hooks/useToast';
import { realTimeService } from '@/services/realTimeService';

interface RealTimeContextType {
  isConnected: boolean;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';
  lastUpdate: Date | null;
  reconnect: () => void;
}

const RealTimeContext = createContext<RealTimeContextType | undefined>(undefined);

export const useRealTime = () => {
  const context = useContext(RealTimeContext);
  if (!context) {
    throw new Error('useRealTime must be used within a RealTimeProvider');
  }
  return context;
};

interface RealTimeProviderProps {
  children: ReactNode;
}

export const RealTimeProvider = ({ children }: RealTimeProviderProps) => {
  const { showToast } = useToast();
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isCancelledRef = useRef(false);

  const handleConnect = () => {
    setConnectionStatus('connecting');
    setIsConnected(true);
    setLastUpdate(new Date());
  };

  const handleError = (error: Event) => {
    setConnectionStatus('error');
    setIsConnected(false);
    console.error('Real-time service error:', error);
    // Clear any existing interval to prevent further polling
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleMessage = useCallback((data: { type: string; payload?: unknown; message?: string; notificationType?: string }) => {
    setLastUpdate(new Date());
    
    // Handle different types of real-time updates
    switch (data.type) {
      case 'donation_update':
        // Refresh donations data
        // dispatch(refreshDonations());
        break;
      case 'claim_update':
        // Refresh claims data
        // dispatch(refreshClaims());
        break;
      case 'pickup_update':
        // Refresh pickups data
        // dispatch(refreshPickups());
        break;
      case 'rating_update':
        // Refresh ratings data
        // dispatch(refreshRatings());
        break;
      case 'social_update':
        // Refresh social posts
        // dispatch(refreshSocialPosts());
        break;
      case 'notification':
        // Show notification toast
        showToast({ 
          message: data.message || 'New notification', 
          type: (data.notificationType as 'default' | 'destructive') || 'default' 
        });
        break;
      default:
        console.log('Unknown real-time update type:', data.type);
    }
  }, [showToast]);

  const reconnect = useCallback(() => {
    if (connectionStatus === 'error' || connectionStatus === 'disconnected') {
      // Reset retry count and try again
      setRetryCount(0);
      setConnectionStatus('connecting');
      
      Promise.all([
        realTimeService.getRealTimeActivities(),
        realTimeService.getRealTimeAnalytics(),
      ])
        .then(() => {
          setIsConnected(true);
          setConnectionStatus('connected');
          setLastUpdate(new Date());
          setRetryCount(0); // Reset retry count on success
        })
        .catch(() => {
          setIsConnected(false);
          setConnectionStatus('error');
        });
    }
  }, [connectionStatus]);

  // COMPLETELY DISABLED - No polling to stop infinite API calls
  useEffect(() => {
    console.log('RealTimeProvider: COMPLETELY DISABLED - No polling to prevent infinite API calls');
    setConnectionStatus('disconnected');
    setIsConnected(false);
    
    // Cleanup function
    return () => {
      console.log('RealTimeProvider: Cleanup - No active polling');
      isCancelledRef.current = true;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  const value: RealTimeContextType = {
    isConnected,
    connectionStatus,
    lastUpdate,
    reconnect,
  };

  return (
    <RealTimeContext.Provider value={value}>
      {children}
    </RealTimeContext.Provider>
  );
};
