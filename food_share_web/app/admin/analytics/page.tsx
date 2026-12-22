'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Download, TrendingUp, Users, Gift, Calendar } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

import { TimePeriod, AdvancedDashboard, AdvancedAnalyticsQuery } from '../../../types/admin';
import { enhancedAdminService } from '../../../services/enhancedAdminService';
import TimePeriodFilter from '../../../components/admin/TimePeriodFilter';
import JumboStatsGrid from '../../../components/admin/JumboStatsGrid';

const AdminAnalyticsPage: React.FC = () => {
  const [dashboard, setDashboard] = useState<AdvancedDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>(TimePeriod.LAST_30_DAYS);
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'overview' | 'donations' | 'users' | 'health'>('overview');

  const loadDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      const query: AdvancedAnalyticsQuery = {
        period: selectedPeriod,
        includeComparison: true
      };

      if (customStartDate && customEndDate) {
        query.startDate = customStartDate;
        query.endDate = customEndDate;
      }

      const data = await enhancedAdminService.getAdvancedDashboard(query);
      setDashboard(data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedPeriod, customStartDate, customEndDate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handlePeriodChange = (period: TimePeriod) => {
    setSelectedPeriod(period);
    setCustomStartDate('');
    setCustomEndDate('');
  };

  const handleCustomDateChange = (startDate: string, endDate: string) => {
    setCustomStartDate(startDate);
    setCustomEndDate(endDate);
  };

  const handleExport = async (type: 'csv' | 'excel') => {
    try {
      const blob = await enhancedAdminService.exportDonations(type, selectedPeriod);
      enhancedAdminService.downloadFile(blob, `analytics-${selectedPeriod}.${type}`);
    } catch (error) {
      console.error('Failed to export data:', error);
    }
  };

  const chartColors = {
    primary: '#3B82F6',
    secondary: '#10B981',
    accent: '#F59E0B',
    danger: '#EF4444',
    purple: '#8B5CF6',
    teal: '#06B6D4'
  };

  const pieChartColors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#84CC16'];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="w-48 h-8 bg-muted rounded animate-pulse"></div>
          <div className="flex gap-4">
            <div className="w-32 h-10 bg-muted rounded animate-pulse"></div>
            <div className="w-24 h-10 bg-muted rounded animate-pulse"></div>
          </div>
        </div>
        <JumboStatsGrid stats={[]} isLoading={true} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-card rounded-xl p-6 h-80 animate-pulse">
              <div className="w-32 h-6 bg-muted rounded mb-4"></div>
              <div className="w-full h-64 bg-muted/50 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-muted-foreground mb-2">Failed to load analytics data</div>
          <button
            onClick={loadDashboard}
            className="px-4 py-2 bg-primary text-on-primary rounded-lg hover:bg-primary/90 transition-colors"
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
          <h1 className="text-2xl font-bold text-foreground">Advanced Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive platform insights and metrics
          </p>
        </div>

        <div className="flex items-center gap-4">
          <TimePeriodFilter
            selectedPeriod={selectedPeriod}
            onPeriodChange={handlePeriodChange}
            customStartDate={customStartDate}
            customEndDate={customEndDate}
            onCustomDateChange={handleCustomDateChange}
          />

          <button
            onClick={loadDashboard}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg hover:bg-muted transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <div className="relative group">
            <button className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg hover:bg-primary/90 transition-colors">
              <Download className="h-4 w-4" />
              Export
            </button>
            <div className="absolute right-0 top-full mt-2 w-32 bg-card border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
              <button
                onClick={() => handleExport('csv')}
                className="w-full px-4 py-2 text-left text-sm hover:bg-muted rounded-t-lg"
              >
                Export CSV
              </button>
              <button
                onClick={() => handleExport('excel')}
                className="w-full px-4 py-2 text-left text-sm hover:bg-muted rounded-b-lg"
              >
                Export Excel
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Jumbo Stats */}
      <JumboStatsGrid stats={dashboard.jumboStats || []} />

      {/* Tabs */}
      <div className="border-b border-border">
        <nav className="flex space-x-8">
          {[
            { key: 'overview', label: 'Overview', icon: TrendingUp },
            { key: 'donations', label: 'Donations', icon: Gift },
            { key: 'users', label: 'Users', icon: Users },
            { key: 'health', label: 'Platform Health', icon: Calendar }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as 'overview' | 'donations' | 'users' | 'health')}
              className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === key
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Donations Over Time */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Donations Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dashboard.donations?.donationsOverTime || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={chartColors.primary}
                    fill={chartColors.primary}
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Claims vs Completions */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Claims vs Completions</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dashboard.donations?.claimsOverTime || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={chartColors.secondary}
                    name="Claims"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    data={dashboard.donations?.completionsOverTime || []}
                    dataKey="value"
                    stroke={chartColors.accent}
                    name="Completions"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* User Registrations */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">User Registrations</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dashboard.users?.registrationsOverTime || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill={chartColors.purple} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Platform Health */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Daily Active Users</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dashboard.platformHealth?.dailyActiveUsers || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={chartColors.teal}
                    fill={chartColors.teal}
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'donations' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Categories */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Top Categories</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dashboard.donations?.topCategories || []}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="count"
                    nameKey="category"
                  >
                    {dashboard.donations?.topCategories?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={pieChartColors[index % pieChartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Urgency Distribution */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Urgency Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dashboard.donations?.urgencyDistribution || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="urgency" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill={chartColors.accent} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Status Distribution */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Status Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dashboard.donations?.statusDistribution || []}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="count"
                    nameKey="status"
                  >
                    {dashboard.donations?.statusDistribution?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={pieChartColors[index % pieChartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Cancellations Over Time */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Cancellations Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dashboard.donations?.cancellationsOverTime || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={chartColors.danger}
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Users by Role */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Users by Role</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dashboard.users?.usersByRole || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="role" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill={chartColors.primary} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Users by Type */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Users by Type</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dashboard.users?.usersByType || []}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="count"
                    nameKey="type"
                  >
                    {dashboard.users?.usersByType?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={pieChartColors[index % pieChartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Active Users Trend */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Active Users Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dashboard.users?.activeUsersOverTime || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={chartColors.secondary}
                    fill={chartColors.secondary}
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Top Cities */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Top Cities</h3>
              <div className="space-y-3">
                {dashboard.users?.topCities?.slice(0, 10).map((city, index) => (
                  <div key={`${city.city}-${city.state}`} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs font-semibold">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium text-foreground">{city.city}, {city.state}</div>
                        <div className="text-sm text-muted-foreground">{city.donationCount} donations</div>
                      </div>
                    </div>
                    <div className="text-lg font-semibold text-foreground">
                      {city.userCount}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'health' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Key Health Metrics */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Health Metrics</h3>
              <JumboStatsGrid stats={dashboard.platformHealth?.keyMetrics || []} />
            </div>

            {/* System Load */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">System Load</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dashboard.platformHealth?.systemLoad || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={chartColors.accent}
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Error Tracking */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border lg:col-span-2">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Errors</h3>
              <div className="space-y-3">
                {dashboard.platformHealth?.topErrors?.map((error, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-destructive/10 rounded-lg">
                    <div>
                      <div className="font-medium text-destructive">{error.error}</div>
                      <div className="text-sm text-destructive">
                        Last occurred: {new Date(error.lastOccurred).toLocaleString()}
                      </div>
                    </div>
                    <div className="bg-destructive/20 text-destructive px-2 py-1 rounded-full text-sm font-medium">
                      {error.count} times
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default AdminAnalyticsPage;