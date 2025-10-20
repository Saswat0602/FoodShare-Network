import axiosInstance from './axiosInstance';
import { ParamBuilder } from '../utils/paramBuilder';
import { API_ENDPOINTS } from '../config/endpoints';
import { logger } from '../utils/logger';

// Types
export interface SocialPost {
  id: string;
  userId: string;
  type: 'donation' | 'claim' | 'achievement' | 'general';
  title: string;
  content: string;
  images?: string[];
  metadata?: {
    donationId?: string;
    claimId?: string;
    achievementId?: string;
    impact?: {
      foodWastePrevented: number;
      carbonSaved: number;
      moneySaved: number;
      peopleHelped: number;
    };
  };
  likes: number;
  comments: number;
  shares: number;
  isPublic: boolean;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
    rating?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface SocialFeed {
  posts: SocialPost[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SocialRecommendation {
  id: string;
  userId: string;
  type: 'user' | 'donation' | 'activity';
  title: string;
  description: string;
  relevance: number;
  metadata?: any;
  createdAt: string;
}

export interface SocialNotification {
  id: string;
  userId: string;
  type: 'like' | 'comment' | 'share' | 'follow' | 'mention';
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  createdAt: string;
}

export interface SocialSettings {
  id: string;
  userId: string;
  publicProfile: boolean;
  showEmail: boolean;
  showPhone: boolean;
  showAddress: boolean;
  allowMessages: boolean;
  allowFollows: boolean;
  notifications: {
    likes: boolean;
    comments: boolean;
    shares: boolean;
    follows: boolean;
    mentions: boolean;
  };
  privacy: {
    posts: 'public' | 'followers' | 'private';
    activity: 'public' | 'followers' | 'private';
    profile: 'public' | 'followers' | 'private';
  };
  createdAt: string;
  updatedAt: string;
}

export interface SocialStats {
  totalPosts: number;
  totalLikes: number;
  totalComments: number;
  totalShares: number;
  totalFollowers: number;
  totalFollowing: number;
  engagementRate: number;
  monthlyStats: {
    month: string;
    posts: number;
    likes: number;
    comments: number;
    shares: number;
  }[];
}

export interface SocialLeaderboard {
  users: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
    totalPosts: number;
    totalLikes: number;
    totalComments: number;
    totalShares: number;
    engagementRate: number;
    rank: number;
  }[];
  period: 'daily' | 'weekly' | 'monthly' | 'all-time';
}

export interface SocialChallenge {
  id: string;
  title: string;
  description: string;
  type: 'donation' | 'impact' | 'engagement' | 'community';
  goal: number;
  current: number;
  progress: number;
  startDate: string;
  endDate: string;
  rewards?: {
    points: number;
    badges: string[];
    achievements: string[];
  };
  participants: number;
  isActive: boolean;
  createdAt: string;
}

export interface SocialGroup {
  id: string;
  name: string;
  description: string;
  avatar?: string;
  coverImage?: string;
  memberCount: number;
  isPublic: boolean;
  isMember: boolean;
  isAdmin: boolean;
  createdAt: string;
}

export interface SocialEvent {
  id: string;
  title: string;
  description: string;
  type: 'donation_drive' | 'community_meetup' | 'volunteer_event' | 'awareness_campaign';
  startDate: string;
  endDate: string;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    latitude?: number;
    longitude?: number;
  };
  organizer: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
  };
  attendees: number;
  maxAttendees?: number;
  isAttending: boolean;
  isPublic: boolean;
  createdAt: string;
}

export interface FollowRelationship {
  id: string;
  followerId: string;
  followingId: string;
  status: 'pending' | 'accepted' | 'blocked';
  createdAt: string;
  follower: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
  };
  following: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
  };
}

export interface ActivityData {
  type: string;
  title: string;
  description: string;
  entityId?: string;
  metadata?: any;
}

// Social Service Class
class SocialService {
  /**
   * Follow a user
   */
  async followUser(userId: string): Promise<FollowRelationship> {
    try {
      const response = await axiosInstance.post<FollowRelationship>(
        API_ENDPOINTS.USERS.FOLLOW(userId)
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error following user:', error);
      throw error;
    }
  }

  /**
   * Unfollow a user
   */
  async unfollowUser(userId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete<{ message: string }>(
        API_ENDPOINTS.USERS.UNFOLLOW(userId)
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error unfollowing user:', error);
      throw error;
    }
  }

  /**
   * Get followers
   */
  async getFollowers(page: number = 1, limit: number = 20): Promise<{
    followers: FollowRelationship[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.USERS.FOLLOWERS}?page=${page}&limit=${limit}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting followers:', error);
      throw error;
    }
  }

  /**
   * Get following
   */
  async getFollowing(page: number = 1, limit: number = 20): Promise<{
    following: FollowRelationship[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.USERS.FOLLOWING}?page=${page}&limit=${limit}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting following:', error);
      throw error;
    }
  }

  /**
   * Get mutual followers
   */
  async getMutualFollowers(userId: string): Promise<FollowRelationship[]> {
    try {
      const response = await axiosInstance.get<FollowRelationship[]>(
        API_ENDPOINTS.USERS.MUTUAL_FOLLOWERS(userId)
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting mutual followers:', error);
      throw error;
    }
  }

  /**
   * Get social feed
   */
  async getSocialFeed(page: number = 1, limit: number = 20): Promise<SocialFeed> {
    try {
      const response = await axiosInstance.get<SocialFeed>(
        `${API_ENDPOINTS.USERS.SOCIAL_FEED}?page=${page}&limit=${limit}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting social feed:', error);
      throw error;
    }
  }

  /**
   * Get social recommendations
   */
  async getSocialRecommendations(): Promise<SocialRecommendation[]> {
    try {
      const response = await axiosInstance.get<SocialRecommendation[]>(
        API_ENDPOINTS.USERS.SOCIAL_RECOMMENDATIONS
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting social recommendations:', error);
      throw error;
    }
  }

  /**
   * Get social notifications
   */
  async getSocialNotifications(page: number = 1, limit: number = 20): Promise<{
    notifications: SocialNotification[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.USERS.SOCIAL_NOTIFICATIONS}?page=${page}&limit=${limit}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting social notifications:', error);
      throw error;
    }
  }

  /**
   * Get social settings
   */
  async getSocialSettings(): Promise<SocialSettings> {
    try {
      const response = await axiosInstance.get<SocialSettings>(
        API_ENDPOINTS.USERS.SOCIAL_SETTINGS
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting social settings:', error);
      throw error;
    }
  }

  /**
   * Update social settings
   */
  async updateSocialSettings(settings: Partial<SocialSettings>): Promise<SocialSettings> {
    try {
      const response = await axiosInstance.put<SocialSettings>(
        API_ENDPOINTS.USERS.SOCIAL_SETTINGS,
        settings
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error updating social settings:', error);
      throw error;
    }
  }

  /**
   * Get social stats
   */
  async getSocialStats(): Promise<SocialStats> {
    try {
      const response = await axiosInstance.get<SocialStats>(
        API_ENDPOINTS.USERS.SOCIAL_STATS
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting social stats:', error);
      throw error;
    }
  }

  /**
   * Get social leaderboard
   */
  async getSocialLeaderboard(period: 'daily' | 'weekly' | 'monthly' | 'all-time' = 'weekly'): Promise<SocialLeaderboard> {
    try {
      const response = await axiosInstance.get<SocialLeaderboard>(
        `${API_ENDPOINTS.USERS.SOCIAL_LEADERBOARD}?period=${period}`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting social leaderboard:', error);
      throw error;
    }
  }

  /**
   * Get social challenges
   */
  async getSocialChallenges(): Promise<SocialChallenge[]> {
    try {
      const response = await axiosInstance.get<SocialChallenge[]>(
        API_ENDPOINTS.USERS.SOCIAL_CHALLENGES
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting social challenges:', error);
      throw error;
    }
  }

  /**
   * Get social groups
   */
  async getSocialGroups(): Promise<SocialGroup[]> {
    try {
      const response = await axiosInstance.get<SocialGroup[]>(
        API_ENDPOINTS.USERS.SOCIAL_GROUPS
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting social groups:', error);
      throw error;
    }
  }

  /**
   * Get social events
   */
  async getSocialEvents(): Promise<SocialEvent[]> {
    try {
      const response = await axiosInstance.get<SocialEvent[]>(
        API_ENDPOINTS.USERS.SOCIAL_EVENTS
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error getting social events:', error);
      throw error;
    }
  }

  /**
   * Share activity
   */
  async shareActivity(activityData: ActivityData): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.USERS.SHARE_ACTIVITY,
        activityData
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error sharing activity:', error);
      throw error;
    }
  }

  /**
   * Join social group
   */
  async joinSocialGroup(groupId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        `/social/groups/${groupId}/join`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error joining social group:', error);
      throw error;
    }
  }

  /**
   * Leave social group
   */
  async leaveSocialGroup(groupId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        `/social/groups/${groupId}/leave`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error leaving social group:', error);
      throw error;
    }
  }

  /**
   * Attend social event
   */
  async attendSocialEvent(eventId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        `/social/events/${eventId}/attend`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error attending social event:', error);
      throw error;
    }
  }

  /**
   * Cancel attendance to social event
   */
  async cancelEventAttendance(eventId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        `/social/events/${eventId}/cancel`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error canceling event attendance:', error);
      throw error;
    }
  }

  /**
   * Participate in social challenge
   */
  async participateInChallenge(challengeId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        `/social/challenges/${challengeId}/participate`
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error participating in challenge:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const socialService = new SocialService();
export default socialService; 