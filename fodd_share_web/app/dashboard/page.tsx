'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { 
  Package, 
  Heart, 
  Users, 
  TrendingUp, 
  Plus, 
  Search,
  Bell,
  Clock
} from 'lucide-react';
import { RootState, AppDispatch } from '../../redux/store';
import { fetchDonations } from '../../redux/slices/donationsSlice';
import { fetchClaims } from '../../redux/slices/claimsSlice';
import { fetchNotifications } from '../../redux/slices/notificationsSlice';
import StatsCard from '../../components/dashboard/StatsCard';
import DonationCard from '../../components/donations/DonationCard';
import Card from '../../components/common/Card';
import ActionButton from '../../components/common/ActionButton';

import { cn } from '../../lib/utils';

const DashboardPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { donations, isLoading: donationsLoading } = useSelector((state: RootState) => state.donations);
  const { claims } = useSelector((state: RootState) => state.claims);
  const { notifications, unreadCount } = useSelector((state: RootState) => state.notifications);

  const [activeTab, setActiveTab] = useState<'recent' | 'nearby' | 'trending'>('recent');

  useEffect(() => {
    // Fetch initial data
    dispatch(fetchDonations({}));
    dispatch(fetchClaims({}));
    dispatch(fetchNotifications({}));
  }, [dispatch]);

  const recentDonations = donations?.slice(0, 6) || [];
  const recentClaims = claims?.slice(0, 3) || [];

  const stats = {
    totalDonations: donations?.length || 0,
    totalClaims: claims?.length || 0,
    activeDonations: donations?.filter(d => d.status === 'available').length || 0,
    foodSaved: donations?.reduce((acc, d) => acc + (d.quantity || 0), 0) || 0,
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <ProtectedRoute>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6 p-6"
      >
      {/* Header */}
      <motion.div variants={itemVariants} className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {user?.fullName || user?.profile?.displayName || 'Friend'}! 👋
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s what&apos;s happening in your food sharing community today.
        </p>
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants}>
        <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-lg">Ready to make a difference?</h3>
              <p className="text-muted-foreground">
                Share food or find what you need in your community.
              </p>
            </div>
            <div className="flex gap-2">
              <ActionButton className="bg-primary hover:bg-primary/90">
                <Plus className="h-4 w-4 mr-2" />
                Donate Food
              </ActionButton>
              <ActionButton variant="outline">
                <Search className="h-4 w-4 mr-2" />
                Find Food
              </ActionButton>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Donations"
            value={stats.totalDonations}
            description="Food items shared"
            icon={Package}
            color="blue"
            trend={{
              value: 12,
              isPositive: true,
              label: 'vs last week'
            }}
          />
          <StatsCard
            title="Active Donations"
            value={stats.activeDonations}
            description="Available now"
            icon={Heart}
            color="green"
            trend={{
              value: 8,
              isPositive: true,
              label: 'vs last week'
            }}
          />
          <StatsCard
            title="Claims Made"
            value={stats.totalClaims}
            description="Food claimed"
            icon={Users}
            color="purple"
            trend={{
              value: 5,
              isPositive: false,
              label: 'vs last week'
            }}
          />
          <StatsCard
            title="Food Saved"
            value={`${stats.foodSaved} kg`}
            description="From going to waste"
            icon={TrendingUp}
            color="orange"
            trend={{
              value: 23,
              isPositive: true,
              label: 'vs last week'
            }}
          />
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Donations Feed */}
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Available Food</h2>
            <div className="flex rounded-lg border">
              {(['recent', 'nearby', 'trending'] as const).map((tab) => (
                <ActionButton
                  key={tab}
                  variant={activeTab === tab ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActiveTab(tab)}
                  className="rounded-none first:rounded-l-lg last:rounded-r-lg capitalize"
                >
                  {tab}
                </ActionButton>
              ))}
            </div>
          </div>

          {donationsLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="space-y-3">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                    <div className="h-20 bg-muted rounded"></div>
                  </div>
                </Card>
              ))}
            </div>
          ) : recentDonations.length > 0 ? (
            <div className="space-y-4">
              {recentDonations.map((donation, index) => (
                <motion.div
                  key={donation.id}
                  variants={itemVariants}
                  transition={{ delay: index * 0.1 }}
                >
                  <DonationCard
                    donation={donation}
                    onClaim={(id) => console.log('Claim donation:', id)}
                    onViewDetails={(id) => console.log('View details:', id)}
                  />
                </motion.div>
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <div className="space-y-4">
                <Package className="h-12 w-12 mx-auto text-muted-foreground" />
                <div>
                  <h3 className="font-semibold">No donations available</h3>
                  <p className="text-sm text-muted-foreground">
                    Be the first to share food in your community!
                  </p>
                </div>
                <ActionButton>
                  <Plus className="h-4 w-4 mr-2" />
                  Donate Food
                </ActionButton>
              </div>
            </Card>
          )}
        </motion.div>

        {/* Sidebar */}
        <motion.div variants={itemVariants} className="space-y-6">
          {/* Notifications */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Bell className="h-4 w-4" />
                Notifications
                {unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                    {unreadCount}
                  </span>
                )}
              </h3>
              <ActionButton variant="ghost" size="sm">
                View all
              </ActionButton>
            </div>
            <div className="space-y-2">
              {notifications?.slice(0, 3).map((notification, index) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    'p-2 rounded-lg border-l-2 text-sm',
                    notification.isRead 
                      ? 'bg-muted/50 border-muted' 
                      : 'bg-blue-50 border-blue-500'
                  )}
                >
                  <p className="font-medium">{notification.title}</p>
                  <p className="text-muted-foreground text-xs">
                    {notification.message}
                  </p>
                </motion.div>
              )) || (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No new notifications
                </p>
              )}
            </div>
          </Card>

          {/* Recent Activity */}
          <Card>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Recent Activity
            </h3>
            <div className="space-y-3">
              {recentClaims.length > 0 ? recentClaims.map((claim, index) => (
                <motion.div
                  key={claim.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 p-2 rounded-lg bg-muted/50"
                >
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                    <Heart className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      Food claimed successfully
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(claim.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </motion.div>
              )) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No recent activity
                </p>
              )}
            </div>
          </Card>

          {/* Quick Stats */}
          <Card>
            <h3 className="font-semibold mb-4">This Week</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Food shared</span>
                <span className="font-medium">12 items</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Claims made</span>
                <span className="font-medium">3 items</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Impact score</span>
                <span className="font-medium">+45 pts</span>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </motion.div>
    </ProtectedRoute>
  );
};

export default DashboardPage;