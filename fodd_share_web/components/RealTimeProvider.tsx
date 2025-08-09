'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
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
  const dispatch = useDispatch<AppDispatch>();
  const { showToast } = useToast();
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const handleConnect = () => {
    setConnectionStatus('connecting');
    setIsConnected(true);
    setLastUpdate(new Date());
  };

  const handleDisconnect = () => {
    setConnectionStatus('disconnected');
    setIsConnected(false);
  };

  const handleError = (error: Event) => {
    setConnectionStatus('error');
    setIsConnected(false);
    console.error('WebSocket error:', error);
    // Don't show error toast to user - fallback to API data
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
  }, [dispatch, showToast]);

  const reconnect = () => {
    if (connectionStatus === 'error' || connectionStatus === 'disconnected') {
      realTimeService.connect();
    }
  };

  useEffect(() => {
    // Initialize real-time service
    realTimeService.onConnect(handleConnect);
    realTimeService.onDisconnect(handleDisconnect);
    realTimeService.onError(handleError);
    realTimeService.onMessage(handleMessage);

    // Attempt to connect
    realTimeService.connect();

    // Cleanup on unmount
    return () => {
      realTimeService.disconnect();
    };
  }, [handleMessage]);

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
