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
  Play,
  Settings,
  TrendingUp,
  TrendingDown,
  Minus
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
    getOverallHealth,
    getUnhealthyMetrics,
    getServiceIssues,
    formatUptime
  } = useAdminHealth();

  const getStatusIcon = (status: 'healthy' | 'warning' | 'critical') => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'critical':
        return <XCircle className="w-5 h-5 text-red-600" />;
    }
  };

  const getStatusColor = (status: 'healthy' | 'warning' | 'critical') => {
    switch (status) {
      case 'healthy':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'warning':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'critical':
        return 'text-red-600 bg-red-50 border-red-200';
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  if (loading && !health) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      </div>
    );
  }

  if (error && !health) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-red-800 mb-2">Health Check Failed</h3>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={refreshHealth}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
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
          <h1 className="text-2xl font-bold text-gray-900">System Health</h1>
          <p className="text-gray-600 mt-1">
            Monitor system performance and health metrics
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            {lastRefresh ? `Updated ${lastRefresh.toLocaleTimeString()}` : 'Never updated'}
          </div>
          
          <select
            value={refreshInterval}
            onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
            className="px-3 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary"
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
                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {autoRefresh ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {autoRefresh ? 'Auto' : 'Manual'}
          </button>
          
          <button
            onClick={refreshHealth}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                System Status: {health.overall.charAt(0).toUpperCase() + health.overall.slice(1)}
              </h2>
              <p className="text-sm opacity-80">
                Uptime: {formatUptime(health.uptime)} • Version: {health.version} • Environment: {health.environment}
              </p>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold">{getUnhealthyMetrics().length}</div>
              <div className="text-sm opacity-80">Issues</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* System Metrics */}
      {health && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(health.metrics).map(([key, metric], index) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                {key === 'database' && <Database className="w-6 h-6 text-blue-600" />}
                {key === 'memory' && <Cpu className="w-6 h-6 text-green-600" />}
                {key === 'cpu' && <Activity className="w-6 h-6 text-orange-600" />}
                {key === 'disk' && <HardDrive className="w-6 h-6 text-purple-600" />}
                {key === 'cache' && <Server className="w-6 h-6 text-indigo-600" />}
                {key === 'api' && <Wifi className="w-6 h-6 text-pink-600" />}
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 capitalize">{key}</h3>
                  <p className="text-sm text-gray-600">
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
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Warning: {metric.threshold.warning}</span>
                    <span>Critical: {metric.threshold.critical}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        metric.status === 'healthy' ? 'bg-green-500' :
                        metric.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ 
                        width: `${Math.min(100, ((typeof metric.value === 'number' ? metric.value : 0) / metric.threshold.critical) * 100)}%` 
                      }}
                    />
                  </div>
                </div>
              )}
              
              <div className="text-xs text-gray-500 mt-2">
                Last checked: {new Date(metric.lastChecked).toLocaleTimeString()}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Services Status */}
      {health && health.services && health.services.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Services Status</h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {health.services.map((service, index) => (
              <motion.div
                key={service.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full ${
                      service.status === 'running' ? 'bg-green-500' :
                      service.status === 'stopped' ? 'bg-gray-500' : 'bg-red-500'
                    }`} />
                    <div>
                      <h3 className="font-medium text-gray-900">{service.name}</h3>
                      <p className="text-sm text-gray-600">
                        Status: {service.status} • Health: {service.health}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {service.responseTime}ms
                    </div>
                    <div className="text-xs text-gray-600">
                      {new Date(service.lastHeartbeat).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* System Statistics */}
      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Requests */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">API Requests</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-2xl font-bold text-blue-600">{stats.requests.total.toLocaleString()}</div>
                <div className="text-sm text-gray-600">Total Requests</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">{stats.requests.successful.toLocaleString()}</div>
                <div className="text-sm text-gray-600">Successful</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">{stats.requests.failed.toLocaleString()}</div>
                <div className="text-sm text-gray-600">Failed</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">{stats.requests.averageResponseTime}ms</div>
                <div className="text-sm text-gray-600">Avg Response</div>
              </div>
            </div>
          </div>
          
          {/* Resources */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Resource Usage</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Memory Usage</span>
                  <span>{formatPercentage(stats.resources.memoryUsage)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full" 
                    style={{ width: `${stats.resources.memoryUsage}%` }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>CPU Usage</span>
                  <span>{formatPercentage(stats.resources.cpuUsage)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full" 
                    style={{ width: `${stats.resources.cpuUsage}%` }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Disk Usage</span>
                  <span>{formatPercentage(stats.resources.diskUsage)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple-500 h-2 rounded-full" 
                    style={{ width: `${stats.resources.diskUsage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Summary */}
      {stats && stats.errors && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Error Summary</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">{stats.errors.last24h}</div>
              <div className="text-sm text-gray-600">Last 24 Hours</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">{stats.errors.last7d}</div>
              <div className="text-sm text-gray-600">Last 7 Days</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">{stats.errors.criticalErrors.length}</div>
              <div className="text-sm text-gray-600">Critical Errors</div>
            </div>
          </div>
          
          {stats.errors.criticalErrors.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Recent Critical Errors</h4>
              {stats.errors.criticalErrors.slice(0, 5).map((error, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded">
                  <div className="flex-1">
                    <div className="font-medium text-red-800">{error.message}</div>
                    <div className="text-sm text-red-600">Count: {error.count}</div>
                  </div>
                  <div className="text-sm text-red-600">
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
