'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Gift, 
  HandHeart, 
  UserCheck, 
  TrendingUp, 
  Activity,
  Clock,
  CheckCircle
} from 'lucide-react';
import adminService, { AdminDashboardStats } from '../../services/adminService';

const StatCard = ({ title, value, icon: Icon, trend, color = 'blue' }: {
  title: string;
  value: string | number;
  icon: any;
  trend?: { value: number; label: string };
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'red';
}) => {
  const colorClasses = {
    blue: 'bg-blue-500 text-blue-600 bg-blue-50',
    green: 'bg-green-500 text-green-600 bg-green-50',
    orange: 'bg-orange-500 text-orange-600 bg-orange-50',
    purple: 'bg-purple-500 text-purple-600 bg-purple-50',
    red: 'bg-red-500 text-red-600 bg-red-50',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-lg shadow-sm border"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {trend && (
            <div className="flex items-center mt-2">
              <TrendingUp className={`h-4 w-4 ${trend.value >= 0 ? 'text-green-500' : 'text-red-500'}`} />
              <span className={`text-sm ml-1 ${trend.value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {trend.value >= 0 ? '+' : ''}{trend.value}% {trend.label}
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color].split(' ')[2]}`}>
          <Icon className={`h-6 w-6 ${colorClasses[color].split(' ')[1]}`} />
        </div>
      </div>
    </motion.div>
  );
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await adminService.getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error('Error fetching admin stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Monitor and manage your FoodShare Network platform
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats?.totalUsers?.toLocaleString() || '0'}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Active Donations"
          value={stats?.activeDonations?.toLocaleString() || '0'}
          icon={Gift}
          color="green"
        />
        <StatCard
          title="Completed Pickups"
          value={stats?.completedPickups?.toLocaleString() || '0'}
          icon={CheckCircle}
          color="purple"
        />
        <StatCard
          title="Pending Verifications"
          value={stats?.pendingVerifications?.toLocaleString() || '0'}
          icon={Clock}
          color="orange"
        />
      </div>

      {/* Impact Metrics */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Impact</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {stats?.impactMetrics?.foodSaved?.toLocaleString() || '0'} lbs
            </div>
            <div className="text-sm text-gray-600 mt-1">Food Saved</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">
              {stats?.impactMetrics?.co2Reduced?.toLocaleString() || '0'} kg
            </div>
            <div className="text-sm text-gray-600 mt-1">CO₂ Reduced</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">
              {stats?.impactMetrics?.peopleHelped?.toLocaleString() || '0'}
            </div>
            <div className="text-sm text-gray-600 mt-1">People Helped</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.a
            href="/admin/users"
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Users className="h-5 w-5 text-blue-600" />
            <span className="font-medium">Manage Users</span>
          </motion.a>
          
          <motion.a
            href="/admin/analytics"
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Activity className="h-5 w-5 text-green-600" />
            <span className="font-medium">View Analytics</span>
          </motion.a>
          
          <motion.a
            href="/admin/reports"
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <HandHeart className="h-5 w-5 text-orange-600" />
            <span className="font-medium">Review Reports</span>
          </motion.a>
          
          <motion.a
            href="/admin/settings"
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <UserCheck className="h-5 w-5 text-purple-600" />
            <span className="font-medium">System Settings</span>
          </motion.a>
        </div>
      </div>
    </div>
  );
}
