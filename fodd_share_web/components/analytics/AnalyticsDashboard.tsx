'use client';

import { motion } from 'framer-motion';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Heart, 
  Package, 
  Clock,
  Star,
  Download
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../redux/store';
import { 
  fetchAnalyticsOverview,
  fetchPersonalAnalytics,
  fetchCommunityAnalytics,
  setTimeRange
} from '../../redux/slices/analyticsSlice';
import StatsCard from '../dashboard/StatsCard';
import Card from '../common/Card';
import ActionButton from '../common/ActionButton';
import LoadingState from '../common/LoadingState';
import { cn } from '../../lib/utils';
// import { AnalyticsContributor } from '../../types/analytics';

interface AnalyticsDashboardProps {
  view?: 'overview' | 'personal' | 'community';
  className?: string;
}

const AnalyticsDashboard = ({
  view = 'overview',
  className,
}: AnalyticsDashboardProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    overview,
    personal,
    community,
    isLoading,
    error,
    timeRange
  } = useSelector((state: RootState) => state.analytics);

  const [selectedTimeRange, setSelectedTimeRange] = useState(timeRange);

  useEffect(() => {
    if (view === 'overview') {
      dispatch(fetchAnalyticsOverview());
    } else if (view === 'personal') {
      dispatch(fetchPersonalAnalytics());
    } else if (view === 'community') {
      dispatch(fetchCommunityAnalytics());
    }
  }, [dispatch, view, selectedTimeRange]);

  const handleTimeRangeChange = (range: string) => {
    setSelectedTimeRange(range);
    dispatch(setTimeRange(range));
  };

  const timeRangeOptions = [
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: '90d', label: '90 Days' },
    { value: '1y', label: '1 Year' },
  ];

  if (isLoading) {
    return (
      <div className={cn('space-y-6', className)}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <StatsCard
              key={i}
              title=""
              value=""
              icon={BarChart3}
              isLoading
            />
          ))}
        </div>
        <div className="text-center py-12">
          <LoadingState text="Loading analytics..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className={cn('text-center py-12', className)}>
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-red-500"
          >
            <BarChart3 className="h-12 w-12 mx-auto" />
          </motion.div>
          <h3 className="text-lg font-semibold">Failed to Load Analytics</h3>
          <p className="text-muted-foreground">{error}</p>
          <ActionButton
            onClick={() => {
              if (view === 'overview') {
                dispatch(fetchAnalyticsOverview());
              } else if (view === 'personal') {
                dispatch(fetchPersonalAnalytics());
              } else if (view === 'community') {
                dispatch(fetchCommunityAnalytics());
              }
            }}
          >
            Retry
          </ActionButton>
        </div>
      </Card>
    );
  }

  const renderOverviewStats = () => {
    if (!overview) return null;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Donations"
          value={overview?.overview?.totalDonations || 0}
          description="Active food donations"
          icon={Package}
          color="blue"
          trend={{
            value: 12,
            isPositive: true,
            label: 'vs last month'
          }}
        />
        <StatsCard
          title="Food Claimed"
          value={overview?.overview?.totalClaims || 0}
          description="Successfully matched"
          icon={Heart}
          color="green"
          trend={{
            value: 8,
            isPositive: true,
            label: 'vs last month'
          }}
        />
        <StatsCard
          title="Active Users"
          value={overview?.overview?.activeUsers || 0}
          description="This month"
          icon={Users}
          color="purple"
          trend={{
            value: 15,
            isPositive: true,
            label: 'vs last month'
          }}
        />
        <StatsCard
          title="Food Saved"
          value={`${overview?.impactMetrics?.totalDonations || 0} kg`}
          description="From going to waste"
          icon={TrendingUp}
          color="orange"
          trend={{
            value: 23,
            isPositive: true,
            label: 'vs last month'
          }}
        />
      </div>
    );
  };

  const renderPersonalStats = () => {
    if (!personal) return null;

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatsCard
            title="My Donations"
            value={personal?.personalImpact?.totalDonations || 0}
            description="Food items shared"
            icon={Package}
            color="blue"
          />
          <StatsCard
            title="Claims Made"
            value={personal?.personalImpact?.totalClaims || 0}
            description="Food items claimed"
            icon={Heart}
            color="green"
          />
          <StatsCard
            title="Impact Score"
            value={personal?.personalStats?.communityRank || 0}
            description="Community contribution"
            icon={Star}
            color="orange"
          />
        </div>

        {/* Recent Activity */}
        <Card title="Recent Activity">
          <div className="space-y-3">
            {personal?.activityHistory?.slice(0, 5).map((activity, index: number) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
              >
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                  {activity.type === 'donation' ? <Package className="h-4 w-4" /> : <Heart className="h-4 w-4" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.title}</p>
                  <p className="text-xs text-muted-foreground">{activity.description}</p>
                </div>
                <div className="text-xs text-muted-foreground">
                  {new Date(activity.date).toLocaleDateString()}
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>
    );
  };

  const renderCommunityStats = () => {
    if (!community) return null;

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Members"
            value={community?.communityOverview?.totalMembers || 0}
            description="Registered users"
            icon={Users}
            color="blue"
          />
          <StatsCard
            title="Active This Month"
            value={community?.communityOverview?.activeMembers || 0}
            description="Engaged users"
            icon={TrendingUp}
            color="green"
          />
          <StatsCard
            title="Food Shared"
            value={`${community?.communityOverview?.totalDonations || 0} kg`}
            description="Total weight saved"
            icon={Package}
            color="orange"
          />
          <StatsCard
            title="Avg Response Time"
            value={'0h'} // avgResponseTime not available in CommunityAnalytics
            description="For claims"
            icon={Clock}
            color="purple"
          />
        </div>

        {/* Top Contributors */}
        <Card title="Top Contributors">
          <div className="space-y-3">
            {community?.topContributors?.slice(0, 5).map((contributor, index: number) => (
              <motion.div
                key={contributor.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
              >
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-sm font-semibold">#{index + 1}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{contributor.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {contributor.donations} donations
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm">{contributor.rating}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('space-y-6', className)}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-muted-foreground">
            {view === 'overview' && 'Platform overview and key metrics'}
            {view === 'personal' && 'Your personal contribution and activity'}
            {view === 'community' && 'Community insights and engagement'}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Time Range Selector */}
          <div className="flex rounded-lg border">
            {timeRangeOptions.map((option) => (
              <ActionButton
                key={option.value}
                variant={selectedTimeRange === option.value ? 'default' : 'ghost'}
                size="sm"
                onClick={() => handleTimeRangeChange(option.value)}
                className="rounded-none first:rounded-l-lg last:rounded-r-lg"
              >
                {option.label}
              </ActionButton>
            ))}
          </div>
          
          <ActionButton variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </ActionButton>
        </div>
      </div>

      {/* Stats Content */}
      {view === 'overview' && renderOverviewStats()}
      {view === 'personal' && renderPersonalStats()}
      {view === 'community' && renderCommunityStats()}
    </motion.div>
  );
};

export default AnalyticsDashboard;
