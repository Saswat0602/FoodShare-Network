'use client';

import { useState, useEffect, useCallback } from 'react';
import { completeAdminService } from '../../services/completeAdminService';

export interface HealthMetric {
  name: string;
  status: 'healthy' | 'warning' | 'critical';
  value: string | number;
  unit?: string;
  threshold?: {
    warning: number;
    critical: number;
  };
  lastChecked: string;
}

export interface SystemHealth {
  overall: 'healthy' | 'warning' | 'critical';
  uptime: number;
  version: string;
  environment: string;
  timestamp: string;
  metrics: {
    database: HealthMetric;
    memory: HealthMetric;
    cpu: HealthMetric;
    disk: HealthMetric;
    cache: HealthMetric;
    api: HealthMetric;
  };
  services: {
    name: string;
    status: 'running' | 'stopped' | 'error';
    health: 'healthy' | 'warning' | 'critical';
    lastHeartbeat: string;
    responseTime: number;
  }[];
}

export interface SystemStats {
  requests: {
    total: number;
    successful: number;
    failed: number;
    averageResponseTime: number;
  };
  users: {
    online: number;
    total: number;
    active24h: number;
  };
  resources: {
    memoryUsage: number;
    cpuUsage: number;
    diskUsage: number;
    networkIO: {
      inbound: number;
      outbound: number;
    };
  };
  errors: {
    last24h: number;
    last7d: number;
    criticalErrors: Array<{
      timestamp: string;
      message: string;
      count: number;
    }>;
  };
}

export interface UseAdminHealthReturn {
  // Health data
  health: SystemHealth | null;
  stats: SystemStats | null;
  loading: boolean;
  error: string | null;
  
  // Real-time monitoring
  autoRefresh: boolean;
  refreshInterval: number;
  lastRefresh: Date | null;
  
  // Actions
  refreshHealth: () => Promise<void>;
  refreshStats: () => Promise<void>;
  toggleAutoRefresh: () => void;
  setRefreshInterval: (interval: number) => void;
  
  // Health utilities
  getOverallHealth: () => 'healthy' | 'warning' | 'critical';
  getUnhealthyMetrics: () => HealthMetric[];
  getServiceIssues: () => SystemHealth['services'];
  formatUptime: (uptime: number) => string;
}

export function useAdminHealth(
  initialAutoRefresh: boolean = true,
  initialInterval: number = 30000 // 30 seconds
): UseAdminHealthReturn {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(initialAutoRefresh);
  const [refreshInterval, setRefreshIntervalState] = useState(initialInterval);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  // Refresh health data
  const refreshHealth = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [healthData, statsData] = await Promise.all([
        completeAdminService.getSystemHealth(),
        completeAdminService.getSystemStats()
      ]);
      
      setHealth(healthData);
      setStats(statsData);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('Failed to load health data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load health data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh stats only
  const refreshStats = useCallback(async () => {
    try {
      const statsData = await completeAdminService.getSystemStats();
      setStats(statsData);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('Failed to load stats:', err);
      setError(err instanceof Error ? err.message : 'Failed to load stats');
    }
  }, []);

  // Toggle auto refresh
  const toggleAutoRefresh = useCallback(() => {
    setAutoRefresh(prev => !prev);
  }, []);

  // Set refresh interval
  const setRefreshInterval = useCallback((interval: number) => {
    setRefreshIntervalState(interval);
  }, []);

  // Get overall health status
  const getOverallHealth = useCallback((): 'healthy' | 'warning' | 'critical' => {
    if (!health) return 'critical';
    return health.overall;
  }, [health]);

  // Get unhealthy metrics
  const getUnhealthyMetrics = useCallback((): HealthMetric[] => {
    if (!health) return [];
    
    return Object.values(health.metrics).filter(
      metric => metric.status === 'warning' || metric.status === 'critical'
    );
  }, [health]);

  // Get services with issues
  const getServiceIssues = useCallback(() => {
    if (!health) return [];
    
    return health.services.filter(
      service => service.status !== 'running' || service.health !== 'healthy'
    );
  }, [health]);

  // Format uptime duration
  const formatUptime = useCallback((uptime: number): string => {
    const days = Math.floor(uptime / (24 * 60 * 60));
    const hours = Math.floor((uptime % (24 * 60 * 60)) / (60 * 60));
    const minutes = Math.floor((uptime % (60 * 60)) / 60);
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  }, []);

  // Auto refresh effect
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      refreshHealth();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, refreshHealth]);

  // Initial load
  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  return {
    health,
    stats,
    loading,
    error,
    autoRefresh,
    refreshInterval,
    lastRefresh,
    refreshHealth,
    refreshStats,
    toggleAutoRefresh,
    setRefreshInterval,
    getOverallHealth,
    getUnhealthyMetrics,
    getServiceIssues,
    formatUptime
  };
}

export default useAdminHealth;
