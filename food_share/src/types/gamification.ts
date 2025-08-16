// Gamification types - consolidated from services and components

// Core Achievement interface
export interface Achievement {
  id: string;
  userId?: string; // Optional for component usage
  type?: string; // Optional for component usage
  name?: string; // Alias for title, optional for component usage
  title?: string; // Optional for component usage
  description: string;
  icon: string;
  category?: string; // Optional for component usage
  points: number;
  unlockedAt?: string;
  earnedAt?: string; // Alias for unlockedAt
  progress?: number;
  maxProgress?: number;
  metadata?: any;
  createdAt?: string;
}

// Core Badge interface
export interface Badge {
  id: string;
  userId?: string; // Optional for component usage
  type?: string; // Optional for component usage
  name?: string; // Alias for title, optional for component usage
  title?: string; // Optional for component usage
  description: string;
  icon: string;
  category?: string; // Optional for component usage
  rarity?: string; // Optional for component usage
  color?: string; // Optional for component usage
  awardedAt?: string;
  earnedAt?: string; // Alias for awardedAt
  metadata?: any;
  createdAt?: string;
}

// Core Streak interface
export interface Streak {
  id: string;
  userId?: string; // Optional for component usage
  type: string;
  currentCount?: number; // Alias for currentStreak
  currentStreak?: number; // Alias for currentCount
  longestCount?: number; // Alias for longestStreak
  longestStreak?: number; // Alias for longestCount
  lastActivity?: string; // Alias for lastActivityDate
  lastActivityDate?: string; // Alias for lastActivity
  nextMilestone?: number;
  startDate?: string;
  createdAt?: string;
  updatedAt?: string;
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

// Service-specific interfaces
export interface UnlockAchievementData {
  type: string;
  title: string;
  description: string;
  icon?: string;
  points?: number;
  metadata?: Record<string, any>;
}

export interface AwardBadgeData {
  type: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  metadata?: Record<string, any>;
}

export interface UpdateStreakData {
  type: string;
  currentStreak?: number;
  longestStreak?: number;
  lastActivityDate?: string;
}

export interface UpdatePointsData {
  action: 'ADD' | 'SUBTRACT' | 'SET';
  points: number;
  reason?: string;
  metadata?: Record<string, any>;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: string;
  target: number;
  current: number;
  reward: {
    type: string;
    points: number;
  };
  isCompleted: boolean;
}

export interface AchievementStats {
  totalPoints: number;
  achievementCount: number;
  typeStats: Record<string, number>;
  recentAchievements: Achievement[];
}

export interface BadgeStats {
  totalBadges: number;
  typeStats: Record<string, number>;
  recentBadges: Badge[];
}

export interface UserPoints {
  totalPoints: number;
  achievementCount: number;
  pointsBreakdown: Array<{
    id: string;
    title: string;
    points: number;
    unlockedAt: string;
  }>;
}

export interface Rewards {
  totalPoints: number;
  recentAchievements: Achievement[];
  recentBadges: Badge[];
  totalRewards: number;
} 