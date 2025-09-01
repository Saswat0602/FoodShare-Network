// Gamification component types

import { RealTimeAchievement, RealTimeBadge, RealTimeAnalytics } from './realTime';

export interface AchievementsBadgesProps {
  achievements: RealTimeAchievement[];
  badges: RealTimeBadge[];
  onAchievementPress?: (achievement: RealTimeAchievement) => void;
  onBadgePress?: (badge: RealTimeBadge) => void;
}

export interface AnalyticsDashboardProps {
  analytics: RealTimeAnalytics | null;
  onViewDetails?: () => void;
} 