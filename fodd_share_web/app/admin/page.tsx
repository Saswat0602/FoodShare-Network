'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Gift, BarChart3, AlertTriangle, TrendingUp, Clock, Shield, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';
import Link from 'next/link';
import { enhancedAdminService } from '../../services/enhancedAdminService';
import { TimePeriod, AdvancedDashboard, AdminStatsOverview } from '../../types/admin';
import TimePeriodFilter from '../../components/admin/TimePeriodFilter';
import JumboStatsGrid from '../../components/admin/JumboStatsGrid';

const AdminDashboard: React.FC = () => {
  const [dashboard, setDashboard] = useState<AdvancedDashboard | null>(null);
  const [stats, setStats] = useState<AdminStatsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>(TimePeriod.LAST_30_DAYS);
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');

  useEffect(() => {
    loadDashboardData();
  }, [selectedPeriod, customStartDate, customEndDate]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const [dashboardData, statsData] = await Promise.all([
        enhancedAdminService.getAdvancedDashboard({
          period: selectedPeriod,
          startDate: customStartDate,
          endDate: customEndDate,
          includeComparison: true
        }),
        enhancedAdminService.getStatsOverview()
      ]);
      
      setDashboard(dashboardData);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePeriodChange = (period: TimePeriod) => {
    setSelectedPeriod(period);
    setCustomStartDate('');
    setCustomEndDate('');
  };

  const handleCustomDateChange = (startDate: string, endDate: string) => {
    setCustomStartDate(startDate);
    setCustomEndDate(endDate);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="w-48 h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="w-32 h-10 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <JumboStatsGrid stats={[]} isLoading={true} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 h-80 animate-pulse">
              <div className="w-32 h-6 bg-gray-200 rounded mb-4"></div>
              <div className="w-full h-64 bg-gray-100 rounded"></div>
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
          <div className="text-gray-500 mb-2">Failed to load dashboard data</div>
          <button
            onClick={loadDashboardData}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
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
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Comprehensive platform overview and insights
          </p>
        </div>
        
        <TimePeriodFilter
          selectedPeriod={selectedPeriod}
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
          className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900">Manage Users</div>
              <div className="text-xs text-gray-500">{stats.totalUsers} total users</div>
            </div>
          </div>
        </Link>
        
        <Link
          href="/admin/donations"
          className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
              <Gift className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900">Manage Donations</div>
              <div className="text-xs text-gray-500">{stats.totalDonations} total donations</div>
            </div>
          </div>
        </Link>
        
        <Link
          href="/admin/claims"
          className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
              <BarChart3 className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900">Manage Claims</div>
              <div className="text-xs text-gray-500">{stats.totalClaims} total claims</div>
            </div>
          </div>
        </Link>
        
        <Link
          href="/admin/analytics"
          className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg group-hover:bg-orange-200 transition-colors">
              <TrendingUp className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900">View Analytics</div>
              <div className="text-xs text-gray-500">Advanced insights</div>
            </div>
          </div>
        </Link>
      </div>

      {/* Jumbo Stats */}
      <JumboStatsGrid stats={dashboard.jumboStats} />

      {/* Platform Health Overview */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Health</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {dashboard.platformHealth.keyMetrics.map((metric, index) => (
            <div key={index} className="text-center">
              <div className="text-2xl mb-1">{metric.icon}</div>
              <div className="text-xl font-bold" style={{ color: metric.color }}>
                {metric.formattedValue}
              </div>
              <div className="text-sm text-gray-600">{metric.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Registrations */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">User Registrations</h3>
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
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Donation Activity</h3>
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
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Claims vs Completions</h3>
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
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Active Users</h3>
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
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Alerts</h3>
          <div className="space-y-3">
            {stats.pendingVerifications > 0 && (
              <div className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                <div>
                  <div className="font-medium text-yellow-800">
                    {stats.pendingVerifications} pending verifications
                  </div>
                  <div className="text-sm text-yellow-600">
                    Users waiting for account verification
                  </div>
                </div>
              </div>
            )}
            
            {stats.pendingReports > 0 && (
              <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                <Shield className="h-5 w-5 text-red-600 flex-shrink-0" />
                <div>
                  <div className="font-medium text-red-800">
                    {stats.pendingReports} pending reports
                  </div>
                  <div className="text-sm text-red-600">
                    Reports requiring admin attention
                  </div>
                </div>
              </div>
            )}
            
            {stats.flaggedRatings > 0 && (
              <div className="flex items-center gap-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-orange-600 flex-shrink-0" />
                <div>
                  <div className="font-medium text-orange-800">
                    {stats.flaggedRatings} flagged ratings
                  </div>
                  <div className="text-sm text-orange-600">
                    Inappropriate content flagged by users
                  </div>
                </div>
              </div>
            )}
            
            {stats.pendingVerifications === 0 && stats.pendingReports === 0 && stats.flaggedRatings === 0 && (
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
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Active Users</span>
              <span className="font-semibold text-gray-900">{stats.activeUsers.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Active Donations</span>
              <span className="font-semibold text-gray-900">{stats.activeDonations.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Completed Donations</span>
              <span className="font-semibold text-gray-900">{stats.completedDonations.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Pending Claims</span>
              <span className="font-semibold text-gray-900">{stats.pendingClaims.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Completed Claims</span>
              <span className="font-semibold text-gray-900">{stats.completedClaims.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Average Rating</span>
              <span className="font-semibold text-gray-900">{stats.averageRating}/5</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;