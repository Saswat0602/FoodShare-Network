import { useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import gamificationService from '../services/gamificationService';
import {
  Achievement,
  Badge,
  Streak,
  LeaderboardEntry,
  UnlockAchievementData,
  AwardBadgeData,
  UpdateStreakData,
  UpdatePointsData,
  Challenge,
  AchievementStats,
  BadgeStats,
  UserPoints,
  Rewards,
} from '../types/gamification';
import { RootState } from '../redux/store';

export const useGamification = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ============================================
  // ACHIEVEMENTS
  // ============================================

  // Get user achievements
  const getUserAchievements = useCallback(async (): Promise<Achievement[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const achievements = await gamificationService.getUserAchievements(user.id);
      return achievements;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get achievements';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Unlock achievement
  const unlockAchievement = useCallback(async (data: UnlockAchievementData): Promise<Achievement> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const achievement = await gamificationService.unlockAchievement(data);
      return achievement;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to unlock achievement';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get achievement stats
  const getAchievementStats = useCallback(async (): Promise<AchievementStats> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const stats = await gamificationService.getAchievementStats(user.id);
      return stats;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get achievement stats';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // BADGES
  // ============================================

  // Get user badges
  const getUserBadges = useCallback(async (): Promise<Badge[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const badges = await gamificationService.getUserBadges(user.id);
      return badges;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get badges';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Award badge
  const awardBadge = useCallback(async (data: AwardBadgeData): Promise<Badge> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const badge = await gamificationService.awardBadge(data);
      return badge;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to award badge';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get badge stats
  const getBadgeStats = useCallback(async (): Promise<BadgeStats> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const stats = await gamificationService.getBadgeStats(user.id);
      return stats;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get badge stats';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // STREAKS
  // ============================================

  // Get user streaks
  const getUserStreaks = useCallback(async (): Promise<Streak[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const streaks = await gamificationService.getUserStreaks(user.id);
      return streaks;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get streaks';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Update streak
  const updateStreak = useCallback(async (data: UpdateStreakData): Promise<Streak> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const streak = await gamificationService.updateStreak(data);
      return streak;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update streak';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Increment streak
  const incrementStreak = useCallback(async (type: string): Promise<Streak> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const streak = await gamificationService.incrementStreak(type);
      return streak;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to increment streak';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // POINTS SYSTEM
  // ============================================

  // Get user points
  const getUserPoints = useCallback(async (): Promise<UserPoints> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const points = await gamificationService.getUserPoints(user.id);
      return points;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get points';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Update points
  const updatePoints = useCallback(async (data: UpdatePointsData): Promise<any> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await gamificationService.updatePoints(data);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update points';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Add points
  const addPoints = useCallback(async (points: number, reason?: string): Promise<any> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await gamificationService.addPoints(points, reason);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to add points';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // LEADERBOARD
  // ============================================

  // Get leaderboard
  const getLeaderboard = useCallback(async (limit?: number): Promise<LeaderboardEntry[]> => {
    setLoading(true);
    setError(null);
    try {
      const leaderboard = await gamificationService.getLeaderboard(limit);
      return leaderboard;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get leaderboard';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ============================================
  // CHALLENGES
  // ============================================

  // Get available challenges
  const getAvailableChallenges = useCallback(async (): Promise<Challenge[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const challenges = await gamificationService.getAvailableChallenges();
      return challenges;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get challenges';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // REWARDS
  // ============================================

  // Get user rewards
  const getRewards = useCallback(async (): Promise<Rewards> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const rewards = await gamificationService.getRewards(user.id);
      return rewards;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get rewards';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // ============================================
  // USER-SPECIFIC ENDPOINTS (for current user)
  // ============================================

  // Get current user achievements
  const getMyAchievements = useCallback(async (): Promise<Achievement[]> => {
    setLoading(true);
    setError(null);
    try {
      const achievements = await gamificationService.getMyAchievements();
      return achievements;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get my achievements';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get current user badges
  const getMyBadges = useCallback(async (): Promise<Badge[]> => {
    setLoading(true);
    setError(null);
    try {
      const badges = await gamificationService.getMyBadges();
      return badges;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get my badges';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get current user streaks
  const getMyStreaks = useCallback(async (): Promise<Streak[]> => {
    setLoading(true);
    setError(null);
    try {
      const streaks = await gamificationService.getMyStreaks();
      return streaks;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get my streaks';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get current user points
  const getMyPoints = useCallback(async (): Promise<UserPoints> => {
    setLoading(true);
    setError(null);
    try {
      const points = await gamificationService.getMyPoints();
      return points;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get my points';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get current user rewards
  const getMyRewards = useCallback(async (): Promise<Rewards> => {
    setLoading(true);
    setError(null);
    try {
      const rewards = await gamificationService.getMyRewards();
      return rewards;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get my rewards';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get current user challenges
  const getMyChallenges = useCallback(async (): Promise<Challenge[]> => {
    setLoading(true);
    setError(null);
    try {
      const challenges = await gamificationService.getMyChallenges();
      return challenges;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get my challenges';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ============================================
  // HELPER METHODS
  // ============================================

  // Helper method to unlock common achievements
  const unlockDonationMilestone = useCallback(async (milestone: number): Promise<Achievement> => {
    return unlockAchievement({
      type: 'DONATION_MILESTONE',
      title: `${milestone} Donations`,
      description: `Made ${milestone} donations`,
      points: milestone * 10,
    });
  }, [unlockAchievement]);

  const unlockClaimMilestone = useCallback(async (milestone: number): Promise<Achievement> => {
    return unlockAchievement({
      type: 'CLAIM_MILESTONE',
      title: `${milestone} Claims`,
      description: `Received ${milestone} donations`,
      points: milestone * 5,
    });
  }, [unlockAchievement]);

  const unlockVolunteerMilestone = useCallback(async (hours: number): Promise<Achievement> => {
    return unlockAchievement({
      type: 'VOLUNTEER_HOURS',
      title: `${hours} Volunteer Hours`,
      description: `Completed ${hours} hours of volunteer work`,
      points: hours * 2,
    });
  }, [unlockAchievement]);

  // Helper method to award common badges
  const awardFirstDonationBadge = useCallback(async (): Promise<Badge> => {
    return awardBadge({
      type: 'FIRST_DONATION',
      title: 'First Donation',
      description: 'Made your first donation',
      icon: '🎉',
      color: '#4CAF50',
    });
  }, [awardBadge]);

  const awardDonationMasterBadge = useCallback(async (): Promise<Badge> => {
    return awardBadge({
      type: 'DONATION_MASTER',
      title: 'Donation Master',
      description: 'Consistently making donations',
      icon: '🏆',
      color: '#FF9800',
    });
  }, [awardBadge]);

  const awardVolunteerHeroBadge = useCallback(async (): Promise<Badge> => {
    return awardBadge({
      type: 'VOLUNTEER_HERO',
      title: 'Volunteer Hero',
      description: 'Dedicated volunteer helping the community',
      icon: '🦸',
      color: '#2196F3',
    });
  }, [awardBadge]);

  const awardCommunityLeaderBadge = useCallback(async (): Promise<Badge> => {
    return awardBadge({
      type: 'COMMUNITY_LEADER',
      title: 'Community Leader',
      description: 'Leading the community in food sharing',
      icon: '👑',
      color: '#9C27B0',
    });
  }, [awardBadge]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    loading,
    error,
    clearError,

    // Achievements
    getUserAchievements,
    unlockAchievement,
    getAchievementStats,

    // Badges
    getUserBadges,
    awardBadge,
    getBadgeStats,

    // Streaks
    getUserStreaks,
    updateStreak,
    incrementStreak,

    // Points
    getUserPoints,
    updatePoints,
    addPoints,

    // Leaderboard
    getLeaderboard,

    // Challenges
    getAvailableChallenges,

    // Rewards
    getRewards,

    // User-specific endpoints
    getMyAchievements,
    getMyBadges,
    getMyStreaks,
    getMyPoints,
    getMyRewards,
    getMyChallenges,

    // Helper methods
    unlockDonationMilestone,
    unlockClaimMilestone,
    unlockVolunteerMilestone,
    awardFirstDonationBadge,
    awardDonationMasterBadge,
    awardVolunteerHeroBadge,
    awardCommunityLeaderBadge,
  };
};
