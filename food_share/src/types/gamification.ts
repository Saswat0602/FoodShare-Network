/**
 * Gamification Types and Interfaces
 * Matches backend Prisma schema for achievements, badges, leaderboards, and streaks
 */

// Achievement Type Enum
export enum AchievementType {
  DONATION_MILESTONE = 'DONATION_MILESTONE',
  CLAIM_MILESTONE = 'CLAIM_MILESTONE',
  STREAK_MILESTONE = 'STREAK_MILESTONE',
  COMMUNITY_CONTRIBUTION = 'COMMUNITY_CONTRIBUTION',
  VOLUNTEER_HOURS = 'VOLUNTEER_HOURS',
  IMPACT_SCORE = 'IMPACT_SCORE',
  VERIFICATION_BADGE = 'VERIFICATION_BADGE',
  SPECIAL_RECOGNITION = 'SPECIAL_RECOGNITION',
}

// Badge Type Enum
export enum BadgeType {
  FIRST_DONATION = 'FIRST_DONATION',
  DONATION_MASTER = 'DONATION_MASTER',
  CLAIM_CHAMPION = 'CLAIM_CHAMPION',
  VOLUNTEER_HERO = 'VOLUNTEER_HERO',
  COMMUNITY_LEADER = 'COMMUNITY_LEADER',
  IMPACT_MAKER = 'IMPACT_MAKER',
  VERIFIED_MEMBER = 'VERIFIED_MEMBER',
  TRUSTED_PARTNER = 'TRUSTED_PARTNER',
  STREAK_KEEPER = 'STREAK_KEEPER',
  CARBON_SAVIOR = 'CARBON_SAVIOR',
}

// Achievement Type Labels (for UI)
export const AchievementTypeLabels: Record<AchievementType, string> = {
  [AchievementType.DONATION_MILESTONE]: 'Donation Milestone',
  [AchievementType.CLAIM_MILESTONE]: 'Claim Milestone',
  [AchievementType.STREAK_MILESTONE]: 'Streak Milestone',
  [AchievementType.COMMUNITY_CONTRIBUTION]: 'Community Contribution',
  [AchievementType.VOLUNTEER_HOURS]: 'Volunteer Hours',
  [AchievementType.IMPACT_SCORE]: 'Impact Score',
  [AchievementType.VERIFICATION_BADGE]: 'Verification Badge',
  [AchievementType.SPECIAL_RECOGNITION]: 'Special Recognition',
};

// Badge Type Labels (for UI)
export const BadgeTypeLabels: Record<BadgeType, string> = {
  [BadgeType.FIRST_DONATION]: 'First Donation',
  [BadgeType.DONATION_MASTER]: 'Donation Master',
  [BadgeType.CLAIM_CHAMPION]: 'Claim Champion',
  [BadgeType.VOLUNTEER_HERO]: 'Volunteer Hero',
  [BadgeType.COMMUNITY_LEADER]: 'Community Leader',
  [BadgeType.IMPACT_MAKER]: 'Impact Maker',
  [BadgeType.VERIFIED_MEMBER]: 'Verified Member',
  [BadgeType.TRUSTED_PARTNER]: 'Trusted Partner',
  [BadgeType.STREAK_KEEPER]: 'Streak Keeper',
  [BadgeType.CARBON_SAVIOR]: 'Carbon Savior',
};

// Badge Type Colors (for UI)
export const BadgeTypeColors: Record<BadgeType, string> = {
  [BadgeType.FIRST_DONATION]: '#4CAF50',
  [BadgeType.DONATION_MASTER]: '#FFD700',
  [BadgeType.CLAIM_CHAMPION]: '#2196F3',
  [BadgeType.VOLUNTEER_HERO]: '#9C27B0',
  [BadgeType.COMMUNITY_LEADER]: '#FF9800',
  [BadgeType.IMPACT_MAKER]: '#00BCD4',
  [BadgeType.VERIFIED_MEMBER]: '#3F51B5',
  [BadgeType.TRUSTED_PARTNER]: '#673AB7',
  [BadgeType.STREAK_KEEPER]: '#FF5722',
  [BadgeType.CARBON_SAVIOR]: '#8BC34A',
};

// Achievement Interface
export interface Achievement {
  id: string;
  userId: string;
  type: AchievementType;
  title: string;
  description: string;
  icon?: string;
  points: number;
  unlockedAt: string;
  metadata?: any;
  createdAt: string;
}

// Badge Interface
export interface Badge {
  id: string;
  userId: string;
  type: BadgeType;
  title: string;
  description: string;
  icon: string;
  color: string;
  earnedAt: string;
  metadata?: any;
  createdAt: string;
}

// Streak Interface
export interface Streak {
  id: string;
  userId: string;
  type: string; // "donation", "claim", "volunteer"
  currentStreak: number;
  longestStreak: number;
  lastActivityDate?: string;
  startDate: string;
  createdAt: string;
  updatedAt: string;
}

// Leaderboard Entry Interface
export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  userAvatar?: string;
  score: number;
  donations?: number;
  claims?: number;
  impactScore?: number;
  badges?: number;
  achievements?: number;
}

// Leaderboard Interface
export interface Leaderboard {
  type: 'points' | 'donations' | 'claims' | 'impact';
  period: 'daily' | 'weekly' | 'monthly' | 'all_time';
  entries: LeaderboardEntry[];
  userRank?: number;
  totalUsers: number;
}

// Unlock Achievement DTO
export interface UnlockAchievementData {
  achievementType: AchievementType;
  title: string;
  description: string;
  icon?: string;
  points?: number;
  metadata?: any;
}

// Award Badge DTO
export interface AwardBadgeData {
  badgeType: BadgeType;
  title: string;
  description: string;
  icon: string;
  color?: string;
  metadata?: any;
}

// Update Streak DTO
export interface UpdateStreakData {
  type: string; // "donation", "claim", "volunteer"
  activityDate?: string;
}

// Update Points DTO
export interface UpdatePointsData {
  points: number;
  reason: string;
  metadata?: any;
}

// Gamification Stats
export interface GamificationStats {
  totalPoints: number;
  totalAchievements: number;
  totalBadges: number;
  currentLongestStreak: number;
  rank: number;
  level: number;
  nextLevelPoints: number;
  progressToNextLevel: number;
}

// Achievement Stats
export interface AchievementStats {
  totalAchievements: number;
  achievementsByType: Record<AchievementType, number>;
  totalPoints: number;
  recentAchievements: Achievement[];
}

// Badge Stats
export interface BadgeStats {
  totalBadges: number;
  badgesByType: Record<BadgeType, number>;
  recentBadges: Badge[];
  featuredBadge?: Badge;
}

// Streak Stats
export interface StreakStats {
  streaks: Streak[];
  longestStreak: number;
  currentStreakType?: string;
  totalDays: number;
}

// Points History Entry
export interface PointsHistoryEntry {
  id: string;
  userId: string;
  points: number;
  reason: string;
  metadata?: any;
  createdAt: string;
}

// Points History
export interface PointsHistory {
  entries: PointsHistoryEntry[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Challenge Interface
export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: string;
  target: number;
  progress: number;
  reward: {
    points: number;
    badge?: BadgeType;
    achievement?: AchievementType;
  };
  startDate: string;
  endDate: string;
  isActive: boolean;
  isCompleted: boolean;
}

// Reward Interface
export interface Reward {
  id: string;
  type: 'points' | 'badge' | 'achievement' | 'special';
  title: string;
  description: string;
  value: number;
  icon?: string;
  claimedAt?: string;
}

// Gamification Response
export interface GamificationResponse {
  stats: GamificationStats;
  achievements: Achievement[];
  badges: Badge[];
  streaks: Streak[];
  challenges?: Challenge[];
  leaderboardPosition?: number;
}

// Achievement Response
export interface AchievementResponse {
  achievement: Achievement;
  message?: string;
  pointsEarned?: number;
}

// Badge Response
export interface BadgeResponse {
  badge: Badge;
  message?: string;
  achievementsUnlocked?: Achievement[];
}

// Streak Response
export interface StreakResponse {
  streak: Streak;
  message?: string;
  milestone?: {
    reached: boolean;
    badge?: Badge;
    achievement?: Achievement;
  };
}

// Leaderboard Query
export interface LeaderboardQuery {
  type?: 'points' | 'donations' | 'claims' | 'impact';
  period?: 'daily' | 'weekly' | 'monthly' | 'all_time';
  limit?: number;
}

// Helper Functions

/**
 * Calculate user level from points
 */
export const calculateLevel = (points: number): number => {
  // 100 points per level
  return Math.floor(points / 100) + 1;
};

/**
 * Calculate points needed for next level
 */
export const calculateNextLevelPoints = (currentPoints: number): number => {
  const currentLevel = calculateLevel(currentPoints);
  return currentLevel * 100;
};

/**
 * Calculate progress to next level (0-100%)
 */
export const calculateLevelProgress = (points: number): number => {
  const currentLevel = calculateLevel(points);
  const pointsInCurrentLevel = points - ((currentLevel - 1) * 100);
  return (pointsInCurrentLevel / 100) * 100;
};

/**
 * Get badge icon name (for icon libraries)
 */
export const getBadgeIcon = (badgeType: BadgeType): string => {
  const iconMap: Record<BadgeType, string> = {
    [BadgeType.FIRST_DONATION]: 'gift',
    [BadgeType.DONATION_MASTER]: 'trophy',
    [BadgeType.CLAIM_CHAMPION]: 'star',
    [BadgeType.VOLUNTEER_HERO]: 'heart',
    [BadgeType.COMMUNITY_LEADER]: 'users',
    [BadgeType.IMPACT_MAKER]: 'trending-up',
    [BadgeType.VERIFIED_MEMBER]: 'check-circle',
    [BadgeType.TRUSTED_PARTNER]: 'shield',
    [BadgeType.STREAK_KEEPER]: 'flame',
    [BadgeType.CARBON_SAVIOR]: 'leaf',
  };
  return iconMap[badgeType] || 'award';
};

/**
 * Get achievement icon name (for icon libraries)
 */
export const getAchievementIcon = (achievementType: AchievementType): string => {
  const iconMap: Record<AchievementType, string> = {
    [AchievementType.DONATION_MILESTONE]: 'gift',
    [AchievementType.CLAIM_MILESTONE]: 'shopping-bag',
    [AchievementType.STREAK_MILESTONE]: 'flame',
    [AchievementType.COMMUNITY_CONTRIBUTION]: 'users',
    [AchievementType.VOLUNTEER_HOURS]: 'clock',
    [AchievementType.IMPACT_SCORE]: 'trending-up',
    [AchievementType.VERIFICATION_BADGE]: 'check-circle',
    [AchievementType.SPECIAL_RECOGNITION]: 'award',
  };
  return iconMap[achievementType] || 'star';
};

/**
 * Format streak message
 */
export const formatStreakMessage = (streak: Streak): string => {
  if (streak.currentStreak === 0) {
    return `Start your ${streak.type} streak today!`;
  }
  if (streak.currentStreak === 1) {
    return `1 day ${streak.type} streak!`;
  }
  return `${streak.currentStreak} days ${streak.type} streak! 🔥`;
};

/**
 * Check if milestone reached
 */
export const checkMilestone = (value: number, milestones: number[]): boolean => {
  return milestones.includes(value);
};

/**
 * Get next milestone
 */
export const getNextMilestone = (value: number, milestones: number[]): number | null => {
  const nextMilestones = milestones.filter(m => m > value).sort((a, b) => a - b);
  return nextMilestones.length > 0 ? nextMilestones[0] : null;
};

/**
 * Common milestone values
 */
export const DONATION_MILESTONES = [1, 5, 10, 25, 50, 100, 250, 500, 1000];
export const CLAIM_MILESTONES = [1, 5, 10, 25, 50, 100, 250, 500];
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 90, 180, 365];
export const POINTS_MILESTONES = [100, 500, 1000, 2500, 5000, 10000, 25000, 50000];
