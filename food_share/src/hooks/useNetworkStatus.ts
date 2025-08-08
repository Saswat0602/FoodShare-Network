import { useState, useEffect, useCallback } from 'react';
import NetInfo from '@react-native-community/netinfo';
import cacheService from '../services/cacheService';

interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean;
  type: string;
  isWiFi: boolean;
  isCellular: boolean;
}

export const useNetworkStatus = () => {
  const [networkState, setNetworkState] = useState<NetworkState>({
    isConnected: true,
    isInternetReachable: true,
    type: 'unknown',
    isWiFi: false,
    isCellular: false,
  });

  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const connected = state.isConnected && state.isInternetReachable;
      
      setNetworkState({
        isConnected: state.isConnected || false,
        isInternetReachable: state.isInternetReachable || false,
        type: state.type,
        isWiFi: state.type === 'wifi',
        isCellular: state.type === 'cellular',
      });

      setIsOnline(connected || false);
    });

    return () => unsubscribe();
  }, []);

  // Network-aware data fetching
  const fetchWithCache = useCallback(async <T>(
    key: string,
    fetchFunction: () => Promise<T>,
    ttl: number = 5 * 60 * 1000
  ): Promise<T> => {
    return cacheService.getWithNetworkFallback(key, fetchFunction, ttl);
  }, []);

  // Check if we should show offline message
  const shouldShowOfflineMessage = useCallback(() => {
    return !isOnline;
  }, [isOnline]);

  // Get connection quality indicator
  const getConnectionQuality = useCallback(() => {
    if (!networkState.isConnected) return 'offline';
    if (!networkState.isInternetReachable) return 'no-internet';
    if (networkState.isWiFi) return 'good';
    if (networkState.isCellular) return 'fair';
    return 'unknown';
  }, [networkState]);

  return {
    networkState,
    isOnline,
    shouldShowOfflineMessage,
    getConnectionQuality,
    fetchWithCache,
  };
};

export default useNetworkStatus;
