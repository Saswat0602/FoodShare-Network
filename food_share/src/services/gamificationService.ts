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
  achievementsCount: number;
  badgesCount: number;
  totalPoints: number;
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
  userId: string;
  type: string;
  title: string;
  description: string;
  points?: number;
}

export interface AwardBadgeData {
  userId: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

// Gamification Service Class
class GamificationService {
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

  // Get leaderboard
  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    try {
      const response = await axiosInstance.get<LeaderboardEntry[]>(
        API_ENDPOINTS.GAMIFICATION.LEADERBOARD
      );
      return response.data;
    } catch (error: any) {
      console.error('Failed to get leaderboard:', error);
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

  // Helper method to unlock common achievements
  async unlockDonationMilestone(userId: string, milestone: number): Promise<Achievement> {
    return this.unlockAchievement({
      userId,
      type: 'DONATION_MILESTONE',
      title: `${milestone} Donations`,
      description: `Made ${milestone} donations`,
      points: milestone * 10,
    });
  }

  async unlockClaimMilestone(userId: string, milestone: number): Promise<Achievement> {
    return this.unlockAchievement({
      userId,
      type: 'CLAIM_MILESTONE',
      title: `${milestone} Claims`,
      description: `Received ${milestone} donations`,
      points: milestone * 5,
    });
  }

  async unlockVolunteerMilestone(userId: string, hours: number): Promise<Achievement> {
    return this.unlockAchievement({
      userId,
      type: 'VOLUNTEER_HOURS',
      title: `${hours} Volunteer Hours`,
      description: `Completed ${hours} hours of volunteer work`,
      points: hours * 2,
    });
  }

  // Helper method to award common badges
  async awardFirstDonationBadge(userId: string): Promise<Badge> {
    return this.awardBadge({
      userId,
      type: 'FIRST_DONATION',
      title: 'First Donation',
      description: 'Made your first donation',
      icon: '🎉',
      color: '#4CAF50',
    });
  }

  async awardDonationMasterBadge(userId: string): Promise<Badge> {
    return this.awardBadge({
      userId,
      type: 'DONATION_MASTER',
      title: 'Donation Master',
      description: 'Consistently making donations',
      icon: '🏆',
      color: '#FF9800',
    });
  }

  async awardVolunteerHeroBadge(userId: string): Promise<Badge> {
    return this.awardBadge({
      userId,
      type: 'VOLUNTEER_HERO',
      title: 'Volunteer Hero',
      description: 'Dedicated volunteer helping the community',
      icon: '🦸',
      color: '#2196F3',
    });
  }

  async awardCommunityLeaderBadge(userId: string): Promise<Badge> {
    return this.awardBadge({
      userId,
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
