'use client';

import React, { useState } from 'react';
import { usePersonalAnalyticsWeb } from '../../hooks/useAnalyticsWeb';
import { Achievement, ActivityItem } from '../../types/analytics';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Skeleton } from '../ui/skeleton';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Gift, 
  HandHeart, 
  Star, 
  Trophy, 
  Leaf, 
  DollarSign, 
  Users, 
  Flame,
  TrendingUp,
  Calendar,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  subtitle?: string;
  color?: string;
  loading?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ 
  icon, 
  title, 
  value, 
  subtitle, 
  color = 'blue',
  loading = false 
}) => {
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-4 w-24" />
              {subtitle && <Skeleton className="h-3 w-20" />}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center space-x-4">
          <div className={`p-3 rounded-full bg-${color}-100 dark:bg-${color}-900/20 border border-${color}-200 dark:border-${color}-800`}>
            <div className={`text-${color}-600 dark:text-${color}-400`}>
              {icon}
            </div>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{title}</p>
            {subtitle && (
              <p className="text-xs text-gray-500 dark:text-gray-400">{subtitle}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

interface ImpactCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  loading?: boolean;
}

const ImpactCard: React.FC<ImpactCardProps> = ({ 
  title, 
  value, 
  icon, 
  color,
  loading = false 
}) => {
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <Skeleton className="h-8 w-8 rounded-full mx-auto mb-2" />
          <Skeleton className="h-6 w-16 mx-auto mb-1" />
          <Skeleton className="h-4 w-20 mx-auto" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6 text-center">
        <div className={`inline-flex p-2 rounded-full bg-${color}-100 dark:bg-${color}-900/20 mb-3`}>
          <div className={`text-${color}-600 dark:text-${color}-400`}>
            {icon}
          </div>
        </div>
        <p className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">{value}</p>
        <p className="text-sm text-gray-600 dark:text-gray-300">{title}</p>
      </CardContent>
    </Card>
  );
};

export default function UserAnalyticsDashboard() {
  const { data: analytics, loading, error, refetch } = usePersonalAnalyticsWeb();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (error) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}
          </AlertDescription>
        </Alert>
        <Button onClick={handleRefresh} disabled={refreshing}>
          {refreshing ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Refreshing...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Your Analytics</h2>
          <p className="text-gray-600 dark:text-gray-300">Track your impact and achievements</p>
        </div>
        <Button 
          onClick={handleRefresh} 
          disabled={refreshing || loading}
          variant="outline"
        >
          {refreshing || loading ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Loading...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </>
          )}
        </Button>
      </div>

      {/* Overview Stats */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Impact Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={<Gift className="h-6 w-6" />}
            title="Donations"
            value={analytics?.overview.totalDonations || 0}
            subtitle="Food items shared"
            color="green"
            loading={loading}
          />
          <StatCard
            icon={<HandHeart className="h-6 w-6" />}
            title="Claims"
            value={analytics?.overview.totalClaims || 0}
            subtitle="Food items received"
            color="blue"
            loading={loading}
          />
          <StatCard
            icon={<Star className="h-6 w-6" />}
            title="Ratings"
            value={analytics?.overview.totalRatings || 0}
            subtitle="Reviews given"
            color="yellow"
            loading={loading}
          />
          <StatCard
            icon={<Trophy className="h-6 w-6" />}
            title="Achievements"
            value={analytics?.overview.totalAchievements || 0}
            subtitle="Milestones reached"
            color="purple"
            loading={loading}
          />
        </div>
      </div>

      {/* Environmental Impact */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Environmental Impact</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <ImpactCard
            title="CO₂ Saved"
            value={`${analytics?.impact.carbonSaved || 0} kg`}
            icon={<Leaf className="h-5 w-5" />}
            color="green"
            loading={loading}
          />
          <ImpactCard
            title="Money Saved"
            value={`$${analytics?.impact.moneySaved || 0}`}
            icon={<DollarSign className="h-5 w-5" />}
            color="blue"
            loading={loading}
          />
          <ImpactCard
            title="People Helped"
            value={`${analytics?.impact.peopleHelped || 0}`}
            icon={<Users className="h-5 w-5" />}
            color="orange"
            loading={loading}
          />
          <ImpactCard
            title="Current Streak"
            value={`${analytics?.overview.currentStreak || 0} days`}
            icon={<Flame className="h-5 w-5" />}
            color="red"
            loading={loading}
          />
        </div>
      </div>

      {/* Achievements */}
      {analytics?.achievements && analytics.achievements.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Recent Achievements</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analytics.achievements.slice(0, 6).map((achievement: Achievement, index: number) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <div className="p-2 rounded-full bg-purple-100 dark:bg-purple-900/20">
                      <Trophy className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                        {achievement.name}
                      </h4>
                      <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                        {achievement.description}
                      </p>
                      <div className="flex items-center mt-2">
                        <Badge 
                          variant={achievement.rarity === 'legendary' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {achievement.rarity}
                        </Badge>
                        <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                          {new Date(achievement.earnedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {analytics?.recentActivity && analytics.recentActivity.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Recent Activity</h3>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {analytics.recentActivity.slice(0, 5).map((activity: ActivityItem, index: number) => (
                  <div key={index} className="p-4 flex items-center space-x-3">
                    <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/20">
                      {activity.type === 'donation' ? (
                        <Gift className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <HandHeart className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {activity.title}
                      </p>
                      {activity.description && (
                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                          {activity.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                      <Calendar className="h-3 w-3 mr-1" />
                      {new Date(activity.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Empty State */}
      {!loading && (!analytics?.overview.totalDonations && !analytics?.overview.totalClaims) && (
        <Card>
          <CardContent className="p-12 text-center">
            <TrendingUp className="h-16 w-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
              Start Your Impact Journey
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Make your first donation or claim to see your analytics here
            </p>
            <Button>
              Browse Donations
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
