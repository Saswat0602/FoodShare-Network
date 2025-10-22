/**
 * Gamification Service
 * Handles all gamification-related API calls (achievements, badges, leaderboards, streaks)
 */

import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { logger } from '../utils/logger';
import {
  Achievement,
  Badge,
  Streak,
  Leaderboard,
  LeaderboardQuery,
  GamificationStats,
  AchievementStats,
  BadgeStats,
  StreakStats,
  PointsHistory,
  Challenge,
  Reward,
  GamificationResponse,
  AchievementResponse,
  BadgeResponse,
  StreakResponse,
  UnlockAchievementData,
  AwardBadgeData,
  UpdateStreakData,
  UpdatePointsData,
} from '../types/gamification';

class GamificationService {
  // ============================================
  // ACHIEVEMENTS
  // ============================================

  /**
   * Get user achievements
   */
  async getUserAchievements(userId: string): Promise<Achievement[]> {
    try {
      logger.debug('Fetching user achievements', { userId }, 'GamificationService');

      const response = await axiosInstance.get<Achievement[]>(
        API_ENDPOINTS.GAMIFICATION.USER_ACHIEVEMENTS(userId)
      );

      logger.debug('User achievements fetched', { count: response.data.length }, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching user achievements:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Unlock achievement
   */
  async unlockAchievement(data: UnlockAchievementData): Promise<AchievementResponse> {
    try {
      logger.debug('Unlocking achievement', data, 'GamificationService');

      const response = await axiosInstance.post<AchievementResponse>(
        API_ENDPOINTS.GAMIFICATION.UNLOCK_ACHIEVEMENT,
        data
      );

      logger.debug('Achievement unlocked', { achievementId: response.data.achievement.id }, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error unlocking achievement:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Get achievement statistics
   */
  async getAchievementStats(userId: string): Promise<AchievementStats> {
    try {
      logger.debug('Fetching achievement stats', { userId }, 'GamificationService');

      const response = await axiosInstance.get<AchievementStats>(
        API_ENDPOINTS.GAMIFICATION.ACHIEVEMENT_STATS(userId)
      );

      logger.debug('Achievement stats fetched', undefined, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching achievement stats:', error, 'GamificationService');
      throw error;
    }
  }

  // ============================================
  // BADGES
  // ============================================

  /**
   * Get user badges
   */
  async getUserBadges(userId: string): Promise<Badge[]> {
    try {
      logger.debug('Fetching user badges', { userId }, 'GamificationService');

      const response = await axiosInstance.get<Badge[]>(
        API_ENDPOINTS.GAMIFICATION.USER_BADGES(userId)
      );

      logger.debug('User badges fetched', { count: response.data.length }, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching user badges:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Award badge
   */
  async awardBadge(data: AwardBadgeData): Promise<BadgeResponse> {
    try {
      logger.debug('Awarding badge', data, 'GamificationService');

      const response = await axiosInstance.post<BadgeResponse>(
        API_ENDPOINTS.GAMIFICATION.AWARD_BADGE,
        data
      );

      logger.debug('Badge awarded', { badgeId: response.data.badge.id }, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error awarding badge:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Get badge statistics
   */
  async getBadgeStats(userId: string): Promise<BadgeStats> {
    try {
      logger.debug('Fetching badge stats', { userId }, 'GamificationService');

      const response = await axiosInstance.get<BadgeStats>(
        API_ENDPOINTS.GAMIFICATION.BADGE_STATS(userId)
      );

      logger.debug('Badge stats fetched', undefined, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching badge stats:', error, 'GamificationService');
      throw error;
    }
  }

  // ============================================
  // STREAKS
  // ============================================

  /**
   * Get user streaks
   */
  async getUserStreaks(userId: string): Promise<Streak[]> {
    try {
      logger.debug('Fetching user streaks', { userId }, 'GamificationService');

      const response = await axiosInstance.get<Streak[]>(
        API_ENDPOINTS.GAMIFICATION.USER_STREAKS(userId)
      );

      logger.debug('User streaks fetched', { count: response.data.length }, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching user streaks:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Update streak
   */
  async updateStreak(data: UpdateStreakData): Promise<StreakResponse> {
    try {
      logger.debug('Updating streak', data, 'GamificationService');

      const response = await axiosInstance.post<StreakResponse>(
        API_ENDPOINTS.GAMIFICATION.UPDATE_STREAK,
        data
      );

      logger.debug('Streak updated', { streakId: response.data.streak.id }, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error updating streak:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Get streak statistics
   */
  async getStreakStats(userId: string): Promise<StreakStats> {
    try {
      logger.debug('Fetching streak stats', { userId }, 'GamificationService');

      const response = await axiosInstance.get<StreakStats>(
        API_ENDPOINTS.GAMIFICATION.STREAK_STATS(userId)
      );

      logger.debug('Streak stats fetched', undefined, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching streak stats:', error, 'GamificationService');
      throw error;
    }
  }

  // ============================================
  // POINTS
  // ============================================

  /**
   * Get user points
   */
  async getUserPoints(userId: string): Promise<number> {
    try {
      logger.debug('Fetching user points', { userId }, 'GamificationService');

      const response = await axiosInstance.get<{ points: number }>(
        API_ENDPOINTS.GAMIFICATION.USER_POINTS(userId)
      );

      logger.debug('User points fetched', { points: response.data.points }, 'GamificationService');
      return response.data.points;
    } catch (error: any) {
      logger.error('Error fetching user points:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Update user points
   */
  async updatePoints(data: UpdatePointsData): Promise<{ points: number; message: string }> {
    try {
      logger.debug('Updating points', data, 'GamificationService');

      const response = await axiosInstance.post<{ points: number; message: string }>(
        API_ENDPOINTS.GAMIFICATION.UPDATE_POINTS,
        data
      );

      logger.debug('Points updated', { newPoints: response.data.points }, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error updating points:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Get points history
   */
  async getPointsHistory(userId: string, page: number = 1, limit: number = 20): Promise<PointsHistory> {
    try {
      logger.debug('Fetching points history', { userId, page, limit }, 'GamificationService');

      const response = await axiosInstance.get<PointsHistory>(
        API_ENDPOINTS.GAMIFICATION.POINTS_HISTORY(userId),
        { params: { page, limit } }
      );

      logger.debug('Points history fetched', { entries: response.data.entries.length }, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching points history:', error, 'GamificationService');
      throw error;
    }
  }

  // ============================================
  // LEADERBOARD
  // ============================================

  /**
   * Get leaderboard
   */
  async getLeaderboard(query?: LeaderboardQuery): Promise<Leaderboard> {
    try {
      logger.debug('Fetching leaderboard', query, 'GamificationService');

      const response = await axiosInstance.get<Leaderboard>(
        API_ENDPOINTS.GAMIFICATION.LEADERBOARD,
        { params: query }
      );

      logger.debug('Leaderboard fetched', { entries: response.data.entries.length }, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching leaderboard:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Get global leaderboard
   */
  async getGlobalLeaderboard(limit: number = 50): Promise<Leaderboard> {
    try {
      logger.debug('Fetching global leaderboard', { limit }, 'GamificationService');

      const response = await axiosInstance.get<Leaderboard>(
        API_ENDPOINTS.GAMIFICATION.GLOBAL_LEADERBOARD,
        { params: { limit } }
      );

      logger.debug('Global leaderboard fetched', undefined, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching global leaderboard:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Get user rank
   */
  async getUserRank(userId: string): Promise<{ rank: number; total: number }> {
    try {
      logger.debug('Fetching user rank', { userId }, 'GamificationService');

      const response = await axiosInstance.get<{ rank: number; total: number }>(
        API_ENDPOINTS.GAMIFICATION.USER_RANK(userId)
      );

      logger.debug('User rank fetched', response.data, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching user rank:', error, 'GamificationService');
      throw error;
    }
  }

  // ============================================
  // CHALLENGES & REWARDS
  // ============================================

  /**
   * Get active challenges
   */
  async getActiveChallenges(): Promise<Challenge[]> {
    try {
      logger.debug('Fetching active challenges', undefined, 'GamificationService');

      const response = await axiosInstance.get<Challenge[]>(
        API_ENDPOINTS.GAMIFICATION.ACTIVE_CHALLENGES
      );

      logger.debug('Active challenges fetched', { count: response.data.length }, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching active challenges:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Get user challenges
   */
  async getUserChallenges(userId: string): Promise<Challenge[]> {
    try {
      logger.debug('Fetching user challenges', { userId }, 'GamificationService');

      const response = await axiosInstance.get<Challenge[]>(
        API_ENDPOINTS.GAMIFICATION.USER_CHALLENGES(userId)
      );

      logger.debug('User challenges fetched', { count: response.data.length }, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching user challenges:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Get user rewards
   */
  async getUserRewards(userId: string): Promise<Reward[]> {
    try {
      logger.debug('Fetching user rewards', { userId }, 'GamificationService');

      const response = await axiosInstance.get<Reward[]>(
        API_ENDPOINTS.GAMIFICATION.USER_REWARDS(userId)
      );

      logger.debug('User rewards fetched', { count: response.data.length }, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching user rewards:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Claim reward
   */
  async claimReward(rewardId: string): Promise<{ reward: Reward; message: string }> {
    try {
      logger.debug('Claiming reward', { rewardId }, 'GamificationService');

      const response = await axiosInstance.post<{ reward: Reward; message: string }>(
        API_ENDPOINTS.GAMIFICATION.CLAIM_REWARD(rewardId)
      );

      logger.debug('Reward claimed', undefined, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error claiming reward:', error, 'GamificationService');
      throw error;
    }
  }

  // ============================================
  // OVERALL STATS
  // ============================================

  /**
   * Get gamification stats
   */
  async getGamificationStats(userId: string): Promise<GamificationStats> {
    try {
      logger.debug('Fetching gamification stats', { userId }, 'GamificationService');

      const response = await axiosInstance.get<GamificationStats>(
        API_ENDPOINTS.GAMIFICATION.STATS(userId)
      );

      logger.debug('Gamification stats fetched', undefined, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching gamification stats:', error, 'GamificationService');
      throw error;
    }
  }

  /**
   * Get gamification overview
   */
  async getGamificationOverview(userId: string): Promise<GamificationResponse> {
    try {
      logger.debug('Fetching gamification overview', { userId }, 'GamificationService');

      const response = await axiosInstance.get<GamificationResponse>(
        API_ENDPOINTS.GAMIFICATION.OVERVIEW(userId)
      );

      logger.debug('Gamification overview fetched', undefined, 'GamificationService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching gamification overview:', error, 'GamificationService');
      throw error;
    }
  }
}

const gamificationService = new GamificationService();
export default gamificationService;
