import axiosInstance from './axiosInstance';
import { ParamBuilder } from '../utils/paramBuilder';
import { API_ENDPOINTS } from '../config/endpoints';

// Types
export interface Achievement {
  id: string;
  userId: string;
  type: string;
  title: string;
  description: string;
  icon?: string;
  points: number;
  unlockedAt: string;
  metadata?: any;
  createdAt: string;
}

export interface Badge {
  id: string;
  userId: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  earnedAt: string;
  metadata?: any;
  createdAt: string;
}

export interface Streak {
  id: string;
  userId: string;
  type: string;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate?: string;
  startDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeaderboardEntry {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  achievementsCount: number;
  badgesCount: number;
  totalPoints: number;
  rank: number;
  recentImpact?: {
    id: string;
    userId: string;
    date: string;
    donationsMade: number;
    donationsReceived: number;
    claimsMade: number;
    claimsReceived: number;
    volunteerHours: number;
    carbonSaved: number;
    moneySaved: number;
    peopleHelped: number;
    createdAt: string;
  };
}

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
  badgeCount: number;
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

// Gamification Service Class
class GamificationService {
  // ============================================
  // ACHIEVEMENTS
  // ============================================

  // Get user achievements
  async getUserAchievements(userId: string): Promise<Achievement[]> {
    try {
      const response = await axiosInstance.get<Achievement[]>(
        API_ENDPOINTS.GAMIFICATION.USER_ACHIEVEMENTS(userId)
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get user achievements:', error);
      throw error;
    }
  }

  // Unlock achievement
  async unlockAchievement(data: UnlockAchievementData): Promise<Achievement> {
    try {
      const response = await axiosInstance.post<Achievement>(
        API_ENDPOINTS.GAMIFICATION.UNLOCK_ACHIEVEMENT,
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to unlock achievement:', error);
      throw error;
    }
  }

  // Get achievement stats
  async getAchievementStats(userId: string): Promise<AchievementStats> {
    try {
      const response = await axiosInstance.get<AchievementStats>(
        `${API_ENDPOINTS.GAMIFICATION.USER_ACHIEVEMENTS(userId)}/stats`
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get achievement stats:', error);
      throw error;
    }
  }

  // ============================================
  // BADGES
  // ============================================

  // Get user badges
  async getUserBadges(userId: string): Promise<Badge[]> {
    try {
      const response = await axiosInstance.get<Badge[]>(
        API_ENDPOINTS.GAMIFICATION.USER_BADGES(userId)
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get user badges:', error);
      throw error;
    }
  }

  // Award badge
  async awardBadge(data: AwardBadgeData): Promise<Badge> {
    try {
      const response = await axiosInstance.post<Badge>(
        API_ENDPOINTS.GAMIFICATION.AWARD_BADGE,
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to award badge:', error);
      throw error;
    }
  }

  // Get badge stats
  async getBadgeStats(userId: string): Promise<BadgeStats> {
    try {
      const response = await axiosInstance.get<BadgeStats>(
        `${API_ENDPOINTS.GAMIFICATION.USER_BADGES(userId)}/stats`
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get badge stats:', error);
      throw error;
    }
  }

  // ============================================
  // STREAKS
  // ============================================

  // Get user streaks
  async getUserStreaks(userId: string): Promise<Streak[]> {
    try {
      const response = await axiosInstance.get<Streak[]>(
        API_ENDPOINTS.GAMIFICATION.USER_STREAKS(userId)
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get user streaks:', error);
      throw error;
    }
  }

  // Update streak
  async updateStreak(data: UpdateStreakData): Promise<Streak> {
    try {
      const response = await axiosInstance.post<Streak>(
        '/gamification/streaks/update',
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to update streak:', error);
      throw error;
    }
  }

  // Increment streak
  async incrementStreak(type: string): Promise<Streak> {
    try {
      const response = await axiosInstance.post<Streak>(
        `/gamification/streaks/increment/${type}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to increment streak:', error);
      throw error;
    }
  }

  // ============================================
  // POINTS SYSTEM
  // ============================================

  // Get user points
  async getUserPoints(userId: string): Promise<UserPoints> {
    try {
      const response = await axiosInstance.get<UserPoints>(
        `/gamification/points/${userId}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get user points:', error);
      throw error;
    }
  }

  // Update points
  async updatePoints(data: UpdatePointsData): Promise<any> {
    try {
      const response = await axiosInstance.post<any>(
        '/gamification/points/update',
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to update points:', error);
      throw error;
    }
  }

  // Add points
  async addPoints(points: number, reason?: string): Promise<any> {
    try {
      const response = await axiosInstance.post<any>(
        '/gamification/points/add',
        { points, reason }
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to add points:', error);
      throw error;
    }
  }

  // ============================================
  // LEADERBOARD
  // ============================================

  // Get leaderboard
  async getLeaderboard(limit?: number): Promise<LeaderboardEntry[]> {
    try {
      const params = limit ? `?limit=${limit}` : '';
      const response = await axiosInstance.get<LeaderboardEntry[]>(
        `${API_ENDPOINTS.GAMIFICATION.LEADERBOARD}${params}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get leaderboard:', error);
      throw error;
    }
  }

  // ============================================
  // CHALLENGES
  // ============================================

  // Get available challenges
  async getAvailableChallenges(): Promise<Challenge[]> {
    try {
      const response = await axiosInstance.get<Challenge[]>(
        API_ENDPOINTS.GAMIFICATION.CHALLENGES
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get challenges:', error);
      throw error;
    }
  }

  // ============================================
  // REWARDS
  // ============================================

  // Get user rewards
  async getRewards(userId: string): Promise<Rewards> {
    try {
      const response = await axiosInstance.get<Rewards>(
        `${API_ENDPOINTS.GAMIFICATION.REWARDS}/${userId}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get rewards:', error);
      throw error;
    }
  }

  // ============================================
  // USER-SPECIFIC ENDPOINTS (for current user)
  // ============================================

  // Get current user achievements
  async getMyAchievements(): Promise<Achievement[]> {
    try {
      const response = await axiosInstance.get<Achievement[]>(
        '/gamification/my-achievements'
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get my achievements:', error);
      throw error;
    }
  }

  // Get current user badges
  async getMyBadges(): Promise<Badge[]> {
    try {
      const response = await axiosInstance.get<Badge[]>(
        '/gamification/my-badges'
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get my badges:', error);
      throw error;
    }
  }

  // Get current user streaks
  async getMyStreaks(): Promise<Streak[]> {
    try {
      const response = await axiosInstance.get<Streak[]>(
        '/gamification/my-streaks'
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get my streaks:', error);
      throw error;
    }
  }

  // Get current user points
  async getMyPoints(): Promise<UserPoints> {
    try {
      const response = await axiosInstance.get<UserPoints>(
        '/gamification/my-points'
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get my points:', error);
      throw error;
    }
  }

  // Get current user rewards
  async getMyRewards(): Promise<Rewards> {
    try {
      const response = await axiosInstance.get<Rewards>(
        '/gamification/my-rewards'
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get my rewards:', error);
      throw error;
    }
  }

  // Get current user challenges
  async getMyChallenges(): Promise<Challenge[]> {
    try {
      const response = await axiosInstance.get<Challenge[]>(
        '/gamification/my-challenges'
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get my challenges:', error);
      throw error;
    }
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  // Helper method to unlock common achievements
  async unlockDonationMilestone(milestone: number): Promise<Achievement> {
    return this.unlockAchievement({
      type: 'DONATION_MILESTONE',
      title: `${milestone} Donations`,
      description: `Made ${milestone} donations`,
      points: milestone * 10,
    });
  }

  async unlockClaimMilestone(milestone: number): Promise<Achievement> {
    return this.unlockAchievement({
      type: 'CLAIM_MILESTONE',
      title: `${milestone} Claims`,
      description: `Received ${milestone} donations`,
      points: milestone * 5,
    });
  }

  async unlockVolunteerMilestone(hours: number): Promise<Achievement> {
    return this.unlockAchievement({
      type: 'VOLUNTEER_HOURS',
      title: `${hours} Volunteer Hours`,
      description: `Completed ${hours} hours of volunteer work`,
      points: hours * 2,
    });
  }

  // Helper method to award common badges
  async awardFirstDonationBadge(): Promise<Badge> {
    return this.awardBadge({
      type: 'FIRST_DONATION',
      title: 'First Donation',
      description: 'Made your first donation',
      icon: '🎉',
      color: '#4CAF50',
    });
  }

  async awardDonationMasterBadge(): Promise<Badge> {
    return this.awardBadge({
      type: 'DONATION_MASTER',
      title: 'Donation Master',
      description: 'Consistently making donations',
      icon: '🏆',
      color: '#FF9800',
    });
  }

  async awardVolunteerHeroBadge(): Promise<Badge> {
    return this.awardBadge({
      type: 'VOLUNTEER_HERO',
      title: 'Volunteer Hero',
      description: 'Dedicated volunteer helping the community',
      icon: '🦸',
      color: '#2196F3',
    });
  }

  async awardCommunityLeaderBadge(): Promise<Badge> {
    return this.awardBadge({
      type: 'COMMUNITY_LEADER',
      title: 'Community Leader',
      description: 'Leading the community in food sharing',
      icon: '👑',
      color: '#9C27B0',
    });
  }
}

// Create and export a singleton instance
const gamificationService = new GamificationService();
export default gamificationService;
