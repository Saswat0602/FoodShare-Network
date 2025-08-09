'use client';

import { useState, useEffect, useCallback } from 'react';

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
    const connection = (navigator as Record<string, unknown>).connection || 
                      (navigator as Record<string, unknown>).mozConnection || 
                      (navigator as Record<string, unknown>).webkitConnection;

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
    const connection = (navigator as Record<string, unknown>).connection || 
                      (navigator as Record<string, unknown>).mozConnection || 
                      (navigator as Record<string, unknown>).webkitConnection;

    if (connection) {
      connection.addEventListener('change', handleConnectionChange);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (connection) {
        connection.removeEventListener('change', handleConnectionChange);
      }
    };
  }, [updateNetworkStatus]);

  return {
    ...networkStatus,
    refresh: updateNetworkStatus,
  };
};
