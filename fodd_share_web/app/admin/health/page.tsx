'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Server,
  Database,
  Cpu,
  HardDrive,
  Wifi,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Pause,
  Play
} from 'lucide-react';
import { useAdminHealth } from '../../../hooks/admin/useAdminHealth';

const AdminHealthPage: React.FC = () => {
  const {
    health,
    stats,
    loading,
    error,
    autoRefresh,
    refreshInterval,
    lastRefresh,
    refreshHealth,
    toggleAutoRefresh,
    setRefreshInterval,
    getUnhealthyMetrics,
    formatUptime
  } = useAdminHealth();

  const getStatusIcon = (status: 'healthy' | 'warning' | 'critical') => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-5 h-5 text-success" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-warning" />;
      case 'critical':
        return <XCircle className="w-5 h-5 text-destructive" />;
    }
  };

  const getStatusColor = (status: 'healthy' | 'warning' | 'critical') => {
    switch (status) {
      case 'healthy':
        return 'text-success bg-success/10 border-success/20';
      case 'warning':
        return 'text-warning bg-warning/10 border-warning/20';
      case 'critical':
        return 'text-destructive bg-destructive/10 border-destructive/20';
    }
  };



  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  if (loading && !health) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (error && !health) {
    return (
      <div className="space-y-6">
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 text-center">
          <AlertTriangle className="w-8 h-8 text-destructive mx-auto mb-4" />
          <h3 className="text-lg font-medium text-destructive mb-2">Health Check Failed</h3>
          <p className="text-destructive mb-4">{error}</p>
          <button
            onClick={refreshHealth}
            className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">System Health</h1>
          <p className="text-muted-foreground mt-1">
            Monitor system performance and health metrics
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            {lastRefresh ? `Updated ${lastRefresh.toLocaleTimeString()}` : 'Never updated'}
          </div>
          
          <select
            value={refreshInterval}
            onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
            className="px-3 py-1 border border-border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-input text-foreground"
          >
            <option value={10000}>10s</option>
            <option value={30000}>30s</option>
            <option value={60000}>1m</option>
            <option value={300000}>5m</option>
          </select>
          
          <button
            onClick={toggleAutoRefresh}
            className={`flex items-center gap-2 px-3 py-1 rounded text-sm transition-colors ${
              autoRefresh 
                ? 'bg-success/20 text-success hover:bg-success/30'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {autoRefresh ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {autoRefresh ? 'Auto' : 'Manual'}
          </button>
          
          <button
            onClick={refreshHealth}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Overall Health Status */}
      {health && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-lg p-6 border ${getStatusColor(health.overall)}`}
        >
          <div className="flex items-center gap-4">
            {getStatusIcon(health.overall)}
            <div className="flex-1">
              <h2 className="text-xl font-semibold">
                {(() => {
                  const overall = health?.overall || 'healthy';
                  return `System Status: ${overall.charAt(0).toUpperCase()}${overall.slice(1)}`;
                })()}
              </h2>
              <p className="text-sm opacity-80">
                Uptime: {formatUptime(health.uptime)} • Version: {health.version} • Environment: {health.environment}
              </p>
            </div>
                          <div className="text-right">
                <div className="text-lg font-bold">{getUnhealthyMetrics()?.length || 0}</div>
                <div className="text-sm opacity-80">Issues</div>
              </div>
          </div>
        </motion.div>
      )}

      {/* System Metrics */}
      {health && health.metrics && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(() => {
            try {
              const metrics = health.metrics || {};
              return Object.entries(metrics).map(([key, metric], index) => (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card rounded-lg shadow-sm border border-border p-6"
                >
              <div className="flex items-center gap-3 mb-4">
                {key === 'database' && <Database className="w-6 h-6 text-info" />}
                {key === 'memory' && <Cpu className="w-6 h-6 text-success" />}
                {key === 'cpu' && <Activity className="w-6 h-6 text-warning" />}
                {key === 'disk' && <HardDrive className="w-6 h-6 text-primary" />}
                {key === 'cache' && <Server className="w-6 h-6 text-info" />}
                {key === 'api' && <Wifi className="w-6 h-6 text-primary" />}
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground capitalize">{key}</h3>
                  <p className="text-sm text-muted-foreground">
                    {typeof metric.value === 'number' 
                      ? `${metric.value}${metric.unit || ''}` 
                      : metric.value
                    }
                  </p>
                </div>
                {getStatusIcon(metric.status)}
              </div>
              
              {metric.threshold && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Warning: {metric.threshold.warning}</span>
                    <span>Critical: {metric.threshold.critical}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        metric.status === 'healthy' ? 'bg-success' :
                        metric.status === 'warning' ? 'bg-warning' : 'bg-destructive'
                      }`}
                      style={{ 
                        width: `${Math.min(100, ((typeof metric.value === 'number' ? metric.value : 0) / metric.threshold.critical) * 100)}%` 
                      }}
                    />
                  </div>
                </div>
              )}
              
              <div className="text-xs text-muted-foreground mt-2">
                Last checked: {metric.lastChecked ? new Date(metric.lastChecked).toLocaleTimeString() : 'Unknown'}
              </div>
            </motion.div>
          ));
            } catch (error) {
              console.error('Error rendering metrics:', error);
              return <div className="text-muted-foreground">Failed to load metrics</div>;
            }
          })()}
        </div>
      )}

      {/* Services Status */}
      {health && health.services && Array.isArray(health.services) && health.services.length > 0 && (
        <div className="bg-card rounded-lg shadow-sm border border-border">
          <div className="p-6 border-b border-border">
            <h2 className="text-lg font-semibold text-foreground">Services Status</h2>
          </div>
          
          <div className="divide-y divide-border">
            {health.services.map((service, index) => (
              <motion.div
                key={service.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-6 hover:bg-muted transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full ${
                      service.status === 'running' ? 'bg-success' :
                      service.status === 'stopped' ? 'bg-muted-foreground' : 'bg-destructive'
                    }`} />
                    <div>
                      <h3 className="font-medium text-foreground">{service.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Status: {service.status} • Health: {service.health}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-sm font-medium text-foreground">
                      {service.responseTime}ms
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {service.lastHeartbeat ? new Date(service.lastHeartbeat).toLocaleTimeString() : 'Unknown'}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* System Statistics */}
      {stats && stats.requests && stats.resources && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Requests */}
          <div className="bg-card rounded-lg shadow-sm border border-border p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">API Requests</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-2xl font-bold text-info">{stats.requests.total.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Total Requests</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-success">{stats.requests.successful.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Successful</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-destructive">{stats.requests.failed.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Failed</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-warning">{stats.requests.averageResponseTime}ms</div>
                <div className="text-sm text-muted-foreground">Avg Response</div>
              </div>
            </div>
          </div>
          
          {/* Resources */}
          <div className="bg-card rounded-lg shadow-sm border border-border p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Resource Usage</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Memory Usage</span>
                  <span>{formatPercentage(stats.resources.memoryUsage)}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-info h-2 rounded-full" 
                    style={{ width: `${stats.resources.memoryUsage}%` }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>CPU Usage</span>
                  <span>{formatPercentage(stats.resources.cpuUsage)}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-success h-2 rounded-full" 
                    style={{ width: `${stats.resources.cpuUsage}%` }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Disk Usage</span>
                  <span>{formatPercentage(stats.resources.diskUsage)}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full" 
                    style={{ width: `${stats.resources.diskUsage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Summary */}
      {stats && stats.errors && Array.isArray(stats.errors.criticalErrors) && (
        <div className="bg-card rounded-lg shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Error Summary</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-destructive">{stats.errors.last24h}</div>
              <div className="text-sm text-muted-foreground">Last 24 Hours</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-warning">{stats.errors.last7d}</div>
              <div className="text-sm text-muted-foreground">Last 7 Days</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-warning">{stats.errors.criticalErrors.length}</div>
              <div className="text-sm text-muted-foreground">Critical Errors</div>
            </div>
          </div>
          
          {stats.errors.criticalErrors.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-foreground">Recent Critical Errors</h4>
              {stats.errors.criticalErrors.slice(0, 5).map((error, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-destructive/10 border border-destructive/20 rounded">
                  <div className="flex-1">
                    <div className="font-medium text-destructive">{error.message}</div>
                    <div className="text-sm text-destructive">Count: {error.count}</div>
                  </div>
                  <div className="text-sm text-destructive">
                    {new Date(error.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminHealthPage;
