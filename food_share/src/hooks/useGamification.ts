/**
 * useGamification Hook
 * Main hook for gamification features (achievements, badges, streaks, leaderboard, points)
 */

import { useState, useCallback, useEffect } from 'react';
import gamificationService from '../services/gamificationService';
import { logger } from '../utils/logger';
import {
  Achievement,
  Badge,
  Streak,
  Leaderboard,
  GamificationStats,
  GamificationResponse,
  Challenge,
  Reward,
  UnlockAchievementData,
  AwardBadgeData,
  UpdateStreakData,
  UpdatePointsData,
  LeaderboardQuery,
} from '../types/gamification';

interface UseGamificationState {
  // Data
  stats: GamificationStats | null;
  achievements: Achievement[];
  badges: Badge[];
  streaks: Streak[];
  leaderboard: Leaderboard | null;
  challenges: Challenge[];
  rewards: Reward[];
  userRank: { rank: number; total: number } | null;
  points: number;
  
  // UI States
  loading: boolean;
  error: string | null;
  
  // Specific loading states
  achievementsLoading: boolean;
  badgesLoading: boolean;
  streaksLoading: boolean;
  leaderboardLoading: boolean;
}

interface UseGamificationReturn extends UseGamificationState {
  // Overview
  loadGamificationOverview: (userId: string) => Promise<void>;
  refreshStats: (userId: string) => Promise<void>;
  
  // Achievements
  loadAchievements: (userId: string) => Promise<void>;
  unlockAchievement: (data: UnlockAchievementData) => Promise<Achievement | null>;
  
  // Badges
  loadBadges: (userId: string) => Promise<void>;
  awardBadge: (data: AwardBadgeData) => Promise<Badge | null>;
  
  // Streaks
  loadStreaks: (userId: string) => Promise<void>;
  updateStreak: (data: UpdateStreakData) => Promise<Streak | null>;
  
  // Points
  loadPoints: (userId: string) => Promise<void>;
  updatePoints: (data: UpdatePointsData) => Promise<void>;
  
  // Leaderboard
  loadLeaderboard: (query?: LeaderboardQuery) => Promise<void>;
  loadGlobalLeaderboard: (limit?: number) => Promise<void>;
  loadUserRank: (userId: string) => Promise<void>;
  
  // Challenges & Rewards
  loadActiveChallenges: () => Promise<void>;
  loadUserChallenges: (userId: string) => Promise<void>;
  loadUserRewards: (userId: string) => Promise<void>;
  claimReward: (rewardId: string) => Promise<Reward | null>;
  
  // Utility
  clearError: () => void;
  resetState: () => void;
}

const initialState: UseGamificationState = {
  stats: null,
  achievements: [],
  badges: [],
  streaks: [],
  leaderboard: null,
  challenges: [],
  rewards: [],
  userRank: null,
  points: 0,
  loading: false,
  error: null,
  achievementsLoading: false,
  badgesLoading: false,
  streaksLoading: false,
  leaderboardLoading: false,
};

export const useGamification = (): UseGamificationReturn => {
  const [state, setState] = useState<UseGamificationState>(initialState);

  /**
   * Load complete gamification overview
   */
  const loadGamificationOverview = useCallback(async (userId: string): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Loading gamification overview', { userId }, 'useGamification');

      const overview = await gamificationService.getGamificationOverview(userId);

      setState(prev => ({
        ...prev,
        loading: false,
        stats: overview.stats,
        achievements: overview.achievements,
        badges: overview.badges,
        streaks: overview.streaks,
        challenges: overview.challenges || [],
      }));

      logger.debug('Gamification overview loaded', undefined, 'useGamification');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load gamification data';
      logger.error('Failed to load gamification overview:', error, 'useGamification');
      // Show error to user so they know what's happening
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage, // Show error to user
        stats: {
          totalAchievements: 0,
          totalBadges: 0,
          currentStreak: 0,
          longestStreak: 0,
          totalPoints: 0,
          level: 1,
          challengesCompleted: 0,
          rewardsClaimed: 0,
        },
        achievements: [],
        badges: [],
        streaks: [],
        challenges: [],
      }));
    }
  }, []);

  /**
   * Refresh stats
   */
  const refreshStats = useCallback(async (userId: string): Promise<void> => {
    try {
      logger.debug('Refreshing gamification stats', { userId }, 'useGamification');

      const stats = await gamificationService.getGamificationStats(userId);

      setState(prev => ({ ...prev, stats }));

      logger.debug('Gamification stats refreshed', undefined, 'useGamification');
    } catch (error: any) {
      logger.error('Error refreshing stats:', error, 'useGamification');
    }
  }, []);

  /**
   * Load achievements
   */
  const loadAchievements = useCallback(async (userId: string): Promise<void> => {
    try {
      setState(prev => ({ ...prev, achievementsLoading: true, error: null }));
      logger.debug('Loading achievements', { userId }, 'useGamification');

      const achievements = await gamificationService.getUserAchievements(userId);

      setState(prev => ({
        ...prev,
        achievementsLoading: false,
        achievements,
      }));

      logger.debug('Achievements loaded', { count: achievements.length }, 'useGamification');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load achievements';
      logger.error('Error loading achievements:', error, 'useGamification');
      setState(prev => ({ ...prev, achievementsLoading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Unlock achievement
   */
  const unlockAchievement = useCallback(async (data: UnlockAchievementData): Promise<Achievement | null> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Unlocking achievement', data, 'useGamification');

      const response = await gamificationService.unlockAchievement(data);

      setState(prev => ({
        ...prev,
        loading: false,
        achievements: [response.achievement, ...prev.achievements],
        points: prev.points + (response.pointsEarned || 0),
      }));

      logger.debug('Achievement unlocked', { achievementId: response.achievement.id }, 'useGamification');
      return response.achievement;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to unlock achievement';
      logger.error('Error unlocking achievement:', error, 'useGamification');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return null;
    }
  }, []);

  /**
   * Load badges
   */
  const loadBadges = useCallback(async (userId: string): Promise<void> => {
    try {
      setState(prev => ({ ...prev, badgesLoading: true, error: null }));
      logger.debug('Loading badges', { userId }, 'useGamification');

      const badges = await gamificationService.getUserBadges(userId);

      setState(prev => ({
        ...prev,
        badgesLoading: false,
        badges,
      }));

      logger.debug('Badges loaded', { count: badges.length }, 'useGamification');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load badges';
      logger.error('Error loading badges:', error, 'useGamification');
      setState(prev => ({ ...prev, badgesLoading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Award badge
   */
  const awardBadge = useCallback(async (data: AwardBadgeData): Promise<Badge | null> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Awarding badge', data, 'useGamification');

      const response = await gamificationService.awardBadge(data);

      setState(prev => ({
        ...prev,
        loading: false,
        badges: [response.badge, ...prev.badges],
      }));

      logger.debug('Badge awarded', { badgeId: response.badge.id }, 'useGamification');
      return response.badge;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to award badge';
      logger.error('Error awarding badge:', error, 'useGamification');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return null;
    }
  }, []);

  /**
   * Load streaks
   */
  const loadStreaks = useCallback(async (userId: string): Promise<void> => {
    try {
      setState(prev => ({ ...prev, streaksLoading: true, error: null }));
      logger.debug('Loading streaks', { userId }, 'useGamification');

      const streaks = await gamificationService.getUserStreaks(userId);

      setState(prev => ({
        ...prev,
        streaksLoading: false,
        streaks,
      }));

      logger.debug('Streaks loaded', { count: streaks.length }, 'useGamification');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load streaks';
      logger.error('Error loading streaks:', error, 'useGamification');
      setState(prev => ({ ...prev, streaksLoading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Update streak
   */
  const updateStreak = useCallback(async (data: UpdateStreakData): Promise<Streak | null> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Updating streak', data, 'useGamification');

      const response = await gamificationService.updateStreak(data);

      setState(prev => ({
        ...prev,
        loading: false,
        streaks: prev.streaks.map(s => 
          s.type === response.streak.type ? response.streak : s
        ),
      }));

      logger.debug('Streak updated', { streakId: response.streak.id }, 'useGamification');
      return response.streak;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update streak';
      logger.error('Error updating streak:', error, 'useGamification');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return null;
    }
  }, []);

  /**
   * Load points
   */
  const loadPoints = useCallback(async (userId: string): Promise<void> => {
    try {
      logger.debug('Loading points', { userId }, 'useGamification');

      const points = await gamificationService.getUserPoints(userId);

      setState(prev => ({ ...prev, points }));

      logger.debug('Points loaded', { points }, 'useGamification');
    } catch (error: any) {
      logger.error('Error loading points:', error, 'useGamification');
    }
  }, []);

  /**
   * Update points
   */
  const updatePoints = useCallback(async (data: UpdatePointsData): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Updating points', data, 'useGamification');

      const response = await gamificationService.updatePoints(data);

      setState(prev => ({
        ...prev,
        loading: false,
        points: response.points,
      }));

      logger.debug('Points updated', { newPoints: response.points }, 'useGamification');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update points';
      logger.error('Error updating points:', error, 'useGamification');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Load leaderboard
   */
  const loadLeaderboard = useCallback(async (query?: LeaderboardQuery): Promise<void> => {
    try {
      setState(prev => ({ ...prev, leaderboardLoading: true, error: null }));
      logger.debug('Loading leaderboard', query, 'useGamification');

      const leaderboard = await gamificationService.getLeaderboard(query);

      setState(prev => ({
        ...prev,
        leaderboardLoading: false,
        leaderboard,
      }));

      logger.debug('Leaderboard loaded', { entries: leaderboard.entries.length }, 'useGamification');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load leaderboard';
      logger.error('Error loading leaderboard:', error, 'useGamification');
      setState(prev => ({ ...prev, leaderboardLoading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Load global leaderboard
   */
  const loadGlobalLeaderboard = useCallback(async (limit?: number): Promise<void> => {
    try {
      setState(prev => ({ ...prev, leaderboardLoading: true, error: null }));
      logger.debug('Loading global leaderboard', { limit }, 'useGamification');

      const leaderboard = await gamificationService.getGlobalLeaderboard(limit);

      setState(prev => ({
        ...prev,
        leaderboardLoading: false,
        leaderboard,
      }));

      logger.debug('Global leaderboard loaded', undefined, 'useGamification');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load leaderboard';
      logger.error('Error loading global leaderboard:', error, 'useGamification');
      setState(prev => ({ ...prev, leaderboardLoading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Load user rank
   */
  const loadUserRank = useCallback(async (userId: string): Promise<void> => {
    try {
      logger.debug('Loading user rank', { userId }, 'useGamification');

      const rank = await gamificationService.getUserRank(userId);

      setState(prev => ({ ...prev, userRank: rank }));

      logger.debug('User rank loaded', rank, 'useGamification');
    } catch (error: any) {
      logger.error('Error loading user rank:', error, 'useGamification');
    }
  }, []);

  /**
   * Load active challenges
   */
  const loadActiveChallenges = useCallback(async (): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Loading active challenges', undefined, 'useGamification');

      const challenges = await gamificationService.getActiveChallenges();

      setState(prev => ({
        ...prev,
        loading: false,
        challenges,
      }));

      logger.debug('Active challenges loaded', { count: challenges.length }, 'useGamification');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load challenges';
      logger.error('Error loading challenges:', error, 'useGamification');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Load user challenges
   */
  const loadUserChallenges = useCallback(async (userId: string): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Loading user challenges', { userId }, 'useGamification');

      const challenges = await gamificationService.getUserChallenges(userId);

      setState(prev => ({
        ...prev,
        loading: false,
        challenges,
      }));

      logger.debug('User challenges loaded', { count: challenges.length }, 'useGamification');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load challenges';
      logger.error('Error loading user challenges:', error, 'useGamification');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Load user rewards
   */
  const loadUserRewards = useCallback(async (userId: string): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Loading user rewards', { userId }, 'useGamification');

      const rewards = await gamificationService.getUserRewards(userId);

      setState(prev => ({
        ...prev,
        loading: false,
        rewards,
      }));

      logger.debug('User rewards loaded', { count: rewards.length }, 'useGamification');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load rewards';
      logger.error('Error loading user rewards:', error, 'useGamification');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Claim reward
   */
  const claimReward = useCallback(async (rewardId: string): Promise<Reward | null> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Claiming reward', { rewardId }, 'useGamification');

      const response = await gamificationService.claimReward(rewardId);

      setState(prev => ({
        ...prev,
        loading: false,
        rewards: prev.rewards.map(r => 
          r.id === rewardId ? response.reward : r
        ),
      }));

      logger.debug('Reward claimed', undefined, 'useGamification');
      return response.reward;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to claim reward';
      logger.error('Error claiming reward:', error, 'useGamification');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return null;
    }
  }, []);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  /**
   * Reset state
   */
  const resetState = useCallback(() => {
    setState(initialState);
  }, []);

  return {
    ...state,
    loadGamificationOverview,
    refreshStats,
    loadAchievements,
    unlockAchievement,
    loadBadges,
    awardBadge,
    loadStreaks,
    updateStreak,
    loadPoints,
    updatePoints,
    loadLeaderboard,
    loadGlobalLeaderboard,
    loadUserRank,
    loadActiveChallenges,
    loadUserChallenges,
    loadUserRewards,
    claimReward,
    clearError,
    resetState,
  };
};

export default useGamification;
