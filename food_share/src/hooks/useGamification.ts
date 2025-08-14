import { useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import gamificationService, {
  Achievement,
  Badge,
  Streak,
  LeaderboardEntry,
  UnlockAchievementData,
  AwardBadgeData,
} from '../services/gamificationService';
import { RootState } from '../redux/store';

export const useGamification = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  // Get leaderboard
  const getLeaderboard = useCallback(async (): Promise<LeaderboardEntry[]> => {
    setLoading(true);
    setError(null);
    try {
      const leaderboard = await gamificationService.getLeaderboard();
      return leaderboard;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get leaderboard';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Unlock achievement
  const unlockAchievement = useCallback(async (data: Omit<UnlockAchievementData, 'userId'>): Promise<Achievement> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const achievement = await gamificationService.unlockAchievement({
        ...data,
        userId: user.id,
      });
      return achievement;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to unlock achievement';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Award badge
  const awardBadge = useCallback(async (data: Omit<AwardBadgeData, 'userId'>): Promise<Badge> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const badge = await gamificationService.awardBadge({
        ...data,
        userId: user.id,
      });
      return badge;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to award badge';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Helper methods for common achievements
  const unlockDonationMilestone = useCallback(async (milestone: number): Promise<Achievement> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const achievement = await gamificationService.unlockDonationMilestone(user.id, milestone);
      return achievement;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to unlock donation milestone';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const unlockClaimMilestone = useCallback(async (milestone: number): Promise<Achievement> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const achievement = await gamificationService.unlockClaimMilestone(user.id, milestone);
      return achievement;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to unlock claim milestone';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const unlockVolunteerMilestone = useCallback(async (hours: number): Promise<Achievement> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const achievement = await gamificationService.unlockVolunteerMilestone(user.id, hours);
      return achievement;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to unlock volunteer milestone';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Helper methods for common badges
  const awardFirstDonationBadge = useCallback(async (): Promise<Badge> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const badge = await gamificationService.awardFirstDonationBadge(user.id);
      return badge;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to award first donation badge';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const awardDonationMasterBadge = useCallback(async (): Promise<Badge> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const badge = await gamificationService.awardDonationMasterBadge(user.id);
      return badge;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to award donation master badge';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const awardVolunteerHeroBadge = useCallback(async (): Promise<Badge> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const badge = await gamificationService.awardVolunteerHeroBadge(user.id);
      return badge;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to award volunteer hero badge';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const awardCommunityLeaderBadge = useCallback(async (): Promise<Badge> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const badge = await gamificationService.awardCommunityLeaderBadge(user.id);
      return badge;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to award community leader badge';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  return {
    // Data fetching
    getUserAchievements,
    getUserBadges,
    getUserStreaks,
    getLeaderboard,
    
    // Achievement management
    unlockAchievement,
    unlockDonationMilestone,
    unlockClaimMilestone,
    unlockVolunteerMilestone,
    
    // Badge management
    awardBadge,
    awardFirstDonationBadge,
    awardDonationMasterBadge,
    awardVolunteerHeroBadge,
    awardCommunityLeaderBadge,
    
    // State
    loading,
    error,
    clearError: () => setError(null),
  };
};
