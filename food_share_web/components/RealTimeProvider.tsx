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
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isCancelledRef = useRef(false);

  // Note: handleMessage is currently disabled to prevent infinite API calls
  // Will be re-enabled when real-time functionality is properly implemented
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
        const notifType = data.notificationType === 'destructive' ? 'error' : 'info';
        showToast(data.message || 'New notification', {
          type: notifType
        });
        break;
      default:
        console.log('Unknown real-time update type:', data.type);
    }
  }, [showToast]);

  const reconnect = useCallback(() => {
    if (connectionStatus === 'error' || connectionStatus === 'disconnected') {
      setConnectionStatus('connecting');

      Promise.all([
        realTimeService.getRealTimeActivities(),
        realTimeService.getRealTimeAnalytics(),
      ])
        .then(() => {
          setIsConnected(true);
          setConnectionStatus('connected');
          setLastUpdate(new Date());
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
