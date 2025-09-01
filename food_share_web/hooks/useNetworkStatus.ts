'use client';

import { useState, useEffect, useCallback } from 'react';

interface NetworkConnection {
  type?: string;
  effectiveType?: string;
  addEventListener?: (event: string, handler: () => void) => void;
  removeEventListener?: (event: string, handler: () => void) => void;
}

interface ExtendedNavigator extends Navigator {
  connection?: NetworkConnection;
  mozConnection?: NetworkConnection;
  webkitConnection?: NetworkConnection;
}

interface NetworkStatus {
  isOnline: boolean;
  isConnected: boolean;
  connectionType: string;
  effectiveType: string;
}

export const useNetworkStatus = () => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isConnected: typeof navigator !== 'undefined' ? navigator.onLine : true,
    connectionType: 'unknown',
    effectiveType: 'unknown',
  });

  const updateNetworkStatus = useCallback(() => {
    const extendedNavigator = navigator as ExtendedNavigator;
    const connection = extendedNavigator.connection || 
                      extendedNavigator.mozConnection || 
                      extendedNavigator.webkitConnection;

    setNetworkStatus({
      isOnline: navigator.onLine,
      isConnected: navigator.onLine,
      connectionType: connection?.type || 'unknown',
      effectiveType: connection?.effectiveType || 'unknown',
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Initial check
    updateNetworkStatus();

    // Event listeners
    const handleOnline = () => updateNetworkStatus();
    const handleOffline = () => updateNetworkStatus();
    const handleConnectionChange = () => updateNetworkStatus();

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Listen for connection changes
    const extendedNavigator = navigator as ExtendedNavigator;
    const connection = extendedNavigator.connection || 
                      extendedNavigator.mozConnection || 
                      extendedNavigator.webkitConnection;

    if (connection && connection.addEventListener) {
      connection.addEventListener('change', handleConnectionChange);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (connection && connection.removeEventListener) {
        connection.removeEventListener('change', handleConnectionChange);
      }
    };
  }, [updateNetworkStatus]);

  return {
    ...networkStatus,
    refresh: updateNetworkStatus,
  };
};
