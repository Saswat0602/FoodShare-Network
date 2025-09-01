// Admin System Health and Monitoring Types

export interface HealthMetric {
  name: string;
  status: 'healthy' | 'warning' | 'critical';
  value: string | number;
  unit?: string;
  threshold?: {
    warning: number;
    critical: number;
  };
  lastChecked?: string;
}

export interface SystemHealth {
  overall: 'healthy' | 'warning' | 'critical';
  status: 'healthy' | 'warning' | 'critical';
  uptime: number;
  memoryUsage: number;
  cpuUsage: number;
  diskUsage: number;
  version: string;
  environment: string;
  timestamp: string;
  metrics: Record<string, {
    name: string;
    status: 'healthy' | 'warning' | 'critical';
    value: string | number;
    unit?: string;
    threshold?: {
      warning: number;
      critical: number;
    };
    lastChecked?: string;
  }>;
  services: ServiceStatus[];
  lastChecked: string;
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

export interface ServiceStatus {
  name: string;
  status: 'up' | 'down' | 'degraded' | 'running' | 'stopped';
  health?: string;
  responseTime?: number;
  lastChecked: string;
  lastHeartbeat?: string;
}

export interface SystemAlert {
  id: string;
  type: 'error' | 'warning' | 'info';
  title: string;
  message: string;
  component: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
}
