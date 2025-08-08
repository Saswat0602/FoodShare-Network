'use client';

import { useState } from 'react';
import { useRealTime } from './RealTimeProvider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface RealTimeIndicatorProps {
  className?: string;
  showDetails?: boolean;
}

export const RealTimeIndicator = ({ className, showDetails = false }: RealTimeIndicatorProps) => {
  const { isConnected, connectionStatus, lastUpdate, reconnect } = useRealTime();
  const [isReconnecting, setIsReconnecting] = useState(false);

  const handleReconnect = async () => {
    setIsReconnecting(true);
    try {
      await reconnect();
    } finally {
      setTimeout(() => setIsReconnecting(false), 2000);
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'connecting':
        return <Clock className="w-4 h-4 text-yellow-500 animate-pulse" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'disconnected':
        return <WifiOff className="w-4 h-4 text-gray-500" />;
      default:
        return <WifiOff className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Live';
      case 'connecting':
        return 'Connecting...';
      case 'error':
        return 'Connection Error';
      case 'disconnected':
        return 'Offline';
      default:
        return 'Unknown';
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'connecting':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'error':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'disconnected':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatLastUpdate = () => {
    if (!lastUpdate) return 'Never';
    const now = new Date();
    const diff = now.getTime() - lastUpdate.getTime();
    const seconds = Math.floor(diff / 1000);
    
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    return `${Math.floor(seconds / 3600)}h ago`;
  };

  if (!showDetails) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <div className="flex items-center gap-1">
          {getStatusIcon()}
          <span className="text-sm font-medium">{getStatusText()}</span>
        </div>
        {connectionStatus === 'error' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReconnect}
            disabled={isReconnecting}
            className="h-6 px-2"
          >
            <RefreshCw className={cn("w-3 h-3", isReconnecting && "animate-spin")} />
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-3 p-3 border rounded-lg", getStatusColor(), className)}>
      <div className="flex items-center gap-2">
        {getStatusIcon()}
        <div>
          <div className="text-sm font-medium">{getStatusText()}</div>
          {lastUpdate && (
            <div className="text-xs opacity-75">
              Last update: {formatLastUpdate()}
            </div>
          )}
        </div>
      </div>
      
      {connectionStatus === 'error' && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleReconnect}
          disabled={isReconnecting}
          className="ml-auto"
        >
          <RefreshCw className={cn("w-3 h-3 mr-1", isReconnecting && "animate-spin")} />
          {isReconnecting ? 'Reconnecting...' : 'Reconnect'}
        </Button>
      )}
      
      {connectionStatus === 'disconnected' && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleReconnect}
          disabled={isReconnecting}
          className="ml-auto"
        >
          <Wifi className="w-3 h-3 mr-1" />
          Connect
        </Button>
      )}
    </div>
  );
};
