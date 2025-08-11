'use client';

import React, { useState } from 'react';

import { Users, Gift, BarChart3, AlertTriangle, TrendingUp, Shield, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';
import Link from 'next/link';
import { TimePeriod } from '../../types/admin';
import TimePeriodFilter from '../../components/admin/TimePeriodFilter';
import JumboStatsGrid from '../../components/admin/JumboStatsGrid';
import { useAdminDashboard } from '../../hooks/admin';

const AdminDashboard: React.FC = () => {
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');

  // Use the new admin dashboard hook
  const {
    dashboardLoading,
    advancedDashboard: dashboard,
    advancedLoading,
    statsOverview: stats,
    statsLoading,
    currentQuery,
    updateQuery,
    refreshAll
  } = useAdminDashboard();

  // Combined loading state
  const loading = dashboardLoading || advancedLoading || statsLoading;

  const handlePeriodChange = (period: TimePeriod) => {
    updateQuery({
      period,
      startDate: '',
      endDate: '',
      includeComparison: true
    });
    setCustomStartDate('');
    setCustomEndDate('');
  };

  const handleCustomDateChange = (startDate: string, endDate: string) => {
    setCustomStartDate(startDate);
    setCustomEndDate(endDate);
    updateQuery({
      period: currentQuery.period,
      startDate,
      endDate,
      includeComparison: true
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="w-48 h-8 bg-muted rounded animate-pulse"></div>
          <div className="w-32 h-10 bg-muted rounded animate-pulse"></div>
        </div>
        <JumboStatsGrid stats={[]} isLoading={true} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-6 h-80 animate-pulse">
              <div className="w-32 h-6 bg-muted rounded mb-4"></div>
              <div className="w-full h-64 bg-muted/50 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!dashboard || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-muted-foreground mb-2">Failed to load dashboard data</div>
          <button
            onClick={refreshAll}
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
          <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive platform overview and insights
          </p>
        </div>
        
        <TimePeriodFilter
          selectedPeriod={currentQuery.period || TimePeriod.LAST_30_DAYS}
          onPeriodChange={handlePeriodChange}
          customStartDate={customStartDate}
          customEndDate={customEndDate}
          onCustomDateChange={handleCustomDateChange}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Link
          href="/admin/users"
          className="bg-card rounded-lg p-4 border border-border hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-info/20 rounded-lg group-hover:bg-info/30 transition-colors">
              <Users className="h-5 w-5 text-info" />
            </div>
            <div>
              <div className="text-sm font-medium text-foreground">Manage Users</div>
              <div className="text-xs text-muted-foreground">{stats.totalUsers} total users</div>
            </div>
          </div>
        </Link>
        
        <Link
          href="/admin/donations"
          className="bg-card rounded-lg p-4 border border-border hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-success/20 rounded-lg group-hover:bg-success/30 transition-colors">
              <Gift className="h-5 w-5 text-success" />
            </div>
            <div>
              <div className="text-sm font-medium text-foreground">Manage Donations</div>
              <div className="text-xs text-muted-foreground">{stats.totalDonations} total donations</div>
            </div>
          </div>
        </Link>
        
        <Link
          href="/admin/claims"
          className="bg-card rounded-lg p-4 border border-border hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-warning/20 rounded-lg group-hover:bg-warning/30 transition-colors">
              <BarChart3 className="h-5 w-5 text-warning" />
            </div>
            <div>
              <div className="text-sm font-medium text-foreground">Manage Claims</div>
              <div className="text-xs text-muted-foreground">{stats.totalClaims} total claims</div>
            </div>
          </div>
        </Link>
        
        <Link
          href="/admin/analytics"
          className="bg-card rounded-lg p-4 border border-border hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-lg group-hover:bg-primary/30 transition-colors">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <div className="text-sm font-medium text-foreground">View Analytics</div>
              <div className="text-xs text-muted-foreground">Advanced insights</div>
            </div>
          </div>
        </Link>
      </div>

      {/* Jumbo Stats */}
      <JumboStatsGrid stats={dashboard.jumboStats} />

      {/* Platform Health Overview */}
      <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Platform Health</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {dashboard.platformHealth.keyMetrics?.map((metric, index) => (
            <div key={index} className="text-center">
              <div className="text-2xl mb-1">
                {(() => {
                  try {
                    if (!metric.icon) return null;
                    if (typeof metric.icon === 'function' || typeof metric.icon === 'object') {
                      return React.createElement(metric.icon, { className: 'w-6 h-6' });
                    }
                    if (typeof metric.icon === 'string') {
                      return <span aria-hidden>{metric.icon}</span>;
                    }
                  } catch (e) {
                    return null;
                  }
                  return null;
                })()}
              </div>
              <div className="text-xl font-bold" style={{ color: metric.color }}>
                {metric.formattedValue}
              </div>
              <div className="text-sm text-muted-foreground">{metric.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Registrations */}
        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">User Registrations</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={dashboard.users.registrationsOverTime}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Donation Activity */}
        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Donation Activity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dashboard.donations.donationsOverTime}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#10B981"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Claims vs Completions */}
        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Claims vs Completions</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dashboard.donations.claimsOverTime}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#8B5CF6" name="Claims" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Daily Active Users */}
        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Daily Active Users</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={dashboard.platformHealth.dailyActiveUsers}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#06B6D4"
                fill="#06B6D4"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Alerts */}
        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">System Alerts</h3>
          <div className="space-y-3">
            {(stats.pendingVerifications || 0) > 0 && (
              <div className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                <div>
                  <div className="font-medium text-yellow-800">
                    {stats.pendingVerifications || 0} pending verifications
                  </div>
                  <div className="text-sm text-yellow-600">
                    Users waiting for account verification
                  </div>
                </div>
              </div>
            )}
            
            {(stats.pendingReports || 0) > 0 && (
              <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                <Shield className="h-5 w-5 text-red-600 flex-shrink-0" />
                <div>
                  <div className="font-medium text-red-800">
                    {stats.pendingReports || 0} pending reports
                  </div>
                  <div className="text-sm text-red-600">
                    Reports requiring admin attention
                  </div>
                </div>
              </div>
            )}
            
            {(stats.flaggedRatings || 0) > 0 && (
              <div className="flex items-center gap-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-orange-600 flex-shrink-0" />
                <div>
                  <div className="font-medium text-orange-800">
                    {stats.flaggedRatings || 0} flagged ratings
                  </div>
                  <div className="text-sm text-orange-600">
                    Inappropriate content flagged by users
                  </div>
                </div>
              </div>
            )}
            
            {(stats.pendingVerifications || 0) === 0 && (stats.pendingReports || 0) === 0 && (stats.flaggedRatings || 0) === 0 && (
              <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <Activity className="h-5 w-5 text-green-600 flex-shrink-0" />
                <div>
                  <div className="font-medium text-green-800">All clear!</div>
                  <div className="text-sm text-green-600">No urgent issues requiring attention</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Quick Stats</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Active Users</span>
              <span className="font-semibold text-foreground">{(stats.activeUsers || 0).toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Active Donations</span>
              <span className="font-semibold text-foreground">{(stats.activeDonations || 0).toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Completed Donations</span>
              <span className="font-semibold text-foreground">{(stats.completedDonations || 0).toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Pending Claims</span>
              <span className="font-semibold text-foreground">{(stats.pendingClaims || 0).toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Completed Claims</span>
              <span className="font-semibold text-foreground">{(stats.completedClaims || 0).toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Average Rating</span>
              <span className="font-semibold text-foreground">{stats.averageRating}/5</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;