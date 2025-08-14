// Gamification component types

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  points: number;
  unlockedAt?: string;
  progress?: number;
  maxProgress?: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  rarity: string;
  awardedAt?: string;
}

export interface Streak {
  id: string;
  type: string;
  currentCount: number;
  longestCount: number;
  lastActivity: string;
  nextMilestone: number;
}

export interface PointsSystem {
  totalPoints: number;
  level: number;
  levelName: string;
  pointsToNextLevel: number;
  progressPercentage: number;
  recentPoints: Array<{
    amount: number;
    reason: string;
    date: string;
  }>;
}

export interface LeaderboardEntry {
  id: string;
  userId: string;
  displayName: string;
  avatar?: string;
  points: number;
  level: number;
  rank: number;
  achievements: number;
  badges: number;
}

export interface Leaderboard {
  entries: LeaderboardEntry[];
  userRank?: number;
  totalParticipants: number;
  lastUpdated: string;
}

export interface GamificationStats {
  totalPoints: number;
  level: number;
  achievements: number;
  badges: number;
  currentStreaks: Streak[];
  leaderboardRank?: number;
  totalParticipants: number;
}

export interface AchievementsBadgesProps {
  achievements: Achievement[];
  badges: Badge[];
  onAchievementPress?: (achievement: Achievement) => void;
  onBadgePress?: (badge: Badge) => void;
}

export interface AnalyticsDashboardProps {
  analytics: GamificationStats | null;
  onViewDetails?: () => void;
} 