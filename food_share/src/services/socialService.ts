import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { 
  UserFollow,
  FollowStats,
  SocialActivity,
  SocialFeed,
  SocialProfile,
  FollowRequest,
  UnfollowRequest,
  SocialFilters,
  SocialRecommendation,
  SocialNotification,
  SocialSettings,
  SocialStats,
  SocialLeaderboard,
  SocialChallenge,
  SocialGroup,
  SocialEvent
} from '../types';

export interface SocialPost {
  id: string;
  userId: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
  };
  content: string;
  images?: string[];
  likes: number;
  comments: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SocialComment {
  id: string;
  postId: string;
  userId: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
  };
  content: string;
  createdAt: string;
}

export interface CreatePostData {
  content: string;
  images?: string[];
  visibility?: 'public' | 'followers' | 'private';
}

export interface UpdatePostData {
  content?: string;
  images?: string[];
  visibility?: 'public' | 'followers' | 'private';
}

export interface SocialPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

class SocialService {
  // Follow/Unfollow functionality
  async followUser(followingId: string): Promise<UserFollow> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.USERS.FOLLOW(followingId)}`);
      return response.data;
    } catch (error) {
      console.error('Error following user:', error);
      throw error;
    }
  }

  async unfollowUser(followingId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.USERS.FOLLOW(followingId)}`);
      return response.data;
    } catch (error) {
      console.error('Error unfollowing user:', error);
      throw error;
    }
  }

  // Get followers and following
  async getFollowers(userId?: string): Promise<UserFollow[]> {
    try {
      const endpoint = userId ? `${API_ENDPOINTS.USERS.FOLLOWERS}/${userId}` : API_ENDPOINTS.USERS.FOLLOWERS;
      const response = await axiosInstance.get(endpoint);
      return response.data;
    } catch (error) {
      console.error('Error getting followers:', error);
      throw error;
    }
  }

  async getFollowing(userId?: string): Promise<UserFollow[]> {
    try {
      const endpoint = userId ? `${API_ENDPOINTS.USERS.FOLLOWING}/${userId}` : API_ENDPOINTS.USERS.FOLLOWING;
      const response = await axiosInstance.get(endpoint);
      return response.data;
    } catch (error) {
      console.error('Error getting following:', error);
      throw error;
    }
  }

  // Get follow statistics
  async getFollowStats(userId: string): Promise<FollowStats> {
    try {
      const [followers, following] = await Promise.all([
        this.getFollowers(userId),
        this.getFollowing(userId)
      ]);

      return {
        followersCount: followers.length,
        followingCount: following.length,
        mutualFollowersCount: 0, // This would need backend calculation
      };
    } catch (error) {
      console.error('Error getting follow stats:', error);
      throw error;
    }
  }

  // Get social profile
  async getSocialProfile(userId: string): Promise<SocialProfile> {
    try {
      const [user, followStats, followers, following] = await Promise.all([
        axiosInstance.get(`${API_ENDPOINTS.USERS.PROFILE}/${userId}/public`),
        this.getFollowStats(userId),
        this.getFollowers(userId),
        this.getFollowing(userId)
      ]);

      return {
        user: user.data,
        followStats,
        isFollowing: false, // This would need to be calculated based on current user
        isFollowedBy: false, // This would need to be calculated based on current user
        mutualFollowers: [], // This would need backend calculation
        recentActivity: [], // This would need to be fetched from activity feed
      };
    } catch (error) {
      console.error('Error getting social profile:', error);
      throw error;
    }
  }

  // Get social activity feed
  async getSocialFeed(filters?: SocialFilters): Promise<SocialFeed> {
    try {
      const params = new URLSearchParams();
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.type) params.append('type', filters.type);
      if (filters?.search) params.append('search', filters.search);

      const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.SOCIAL_FEED}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting social feed:', error);
      throw error;
    }
  }

  // Get social recommendations
  async getSocialRecommendations(limit?: number): Promise<SocialRecommendation[]> {
    try {
      const params = new URLSearchParams();
      if (limit) params.append('limit', limit.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.SOCIAL_RECOMMENDATIONS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting social recommendations:', error);
      throw error;
    }
  }

  // Get social notifications
  async getSocialNotifications(page?: number, limit?: number): Promise<SocialNotification[]> {
    try {
      const params = new URLSearchParams();
      if (page) params.append('page', page.toString());
      if (limit) params.append('limit', limit.toString());

      const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.SOCIAL_NOTIFICATIONS}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting social notifications:', error);
      throw error;
    }
  }

  // Mark notification as read
  async markNotificationAsRead(notificationId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.put(`${API_ENDPOINTS.USERS.SOCIAL_NOTIFICATIONS}/${notificationId}/read`);
      return response.data;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  // Get social settings
  async getSocialSettings(): Promise<SocialSettings> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.USERS.SOCIAL_SETTINGS);
      return response.data;
    } catch (error) {
      console.error('Error getting social settings:', error);
      throw error;
    }
  }

  // Update social settings
  async updateSocialSettings(settings: Partial<SocialSettings>): Promise<SocialSettings> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.USERS.SOCIAL_SETTINGS, settings);
      return response.data;
    } catch (error) {
      console.error('Error updating social settings:', error);
      throw error;
    }
  }

  // Get social statistics
  async getSocialStats(): Promise<SocialStats> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.USERS.SOCIAL_STATS);
      return response.data;
    } catch (error) {
      console.error('Error getting social stats:', error);
      throw error;
    }
  }

  // Get social leaderboard
  async getSocialLeaderboard(category: string, period: string): Promise<SocialLeaderboard[]> {
    try {
      const params = new URLSearchParams();
      params.append('category', category);
      params.append('period', period);

      const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.SOCIAL_LEADERBOARD}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error getting social leaderboard:', error);
      throw error;
    }
  }

  // Get social challenges
  async getSocialChallenges(): Promise<SocialChallenge[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.USERS.SOCIAL_CHALLENGES);
      return response.data;
    } catch (error) {
      console.error('Error getting social challenges:', error);
      throw error;
    }
  }

  // Join social challenge
  async joinSocialChallenge(challengeId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.USERS.SOCIAL_CHALLENGES}/${challengeId}/join`);
      return response.data;
    } catch (error) {
      console.error('Error joining social challenge:', error);
      throw error;
    }
  }

  // Leave social challenge
  async leaveSocialChallenge(challengeId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.USERS.SOCIAL_CHALLENGES}/${challengeId}/join`);
      return response.data;
    } catch (error) {
      console.error('Error leaving social challenge:', error);
      throw error;
    }
  }

  // Get social groups
  async getSocialGroups(): Promise<SocialGroup[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.USERS.SOCIAL_GROUPS);
      return response.data;
    } catch (error) {
      console.error('Error getting social groups:', error);
      throw error;
    }
  }

  // Join social group
  async joinSocialGroup(groupId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.USERS.SOCIAL_GROUPS}/${groupId}/join`);
      return response.data;
    } catch (error) {
      console.error('Error joining social group:', error);
      throw error;
    }
  }

  // Leave social group
  async leaveSocialGroup(groupId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.USERS.SOCIAL_GROUPS}/${groupId}/join`);
      return response.data;
    } catch (error) {
      console.error('Error leaving social group:', error);
      throw error;
    }
  }

  // Get social events
  async getSocialEvents(): Promise<SocialEvent[]> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.USERS.SOCIAL_EVENTS);
      return response.data;
    } catch (error) {
      console.error('Error getting social events:', error);
      throw error;
    }
  }

  // Attend social event
  async attendSocialEvent(eventId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.USERS.SOCIAL_EVENTS}/${eventId}/attend`);
      return response.data;
    } catch (error) {
      console.error('Error attending social event:', error);
      throw error;
    }
  }

  // Leave social event
  async leaveSocialEvent(eventId: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.delete(`${API_ENDPOINTS.USERS.SOCIAL_EVENTS}/${eventId}/attend`);
      return response.data;
    } catch (error) {
      console.error('Error leaving social event:', error);
      throw error;
    }
  }

  // Share activity
  async shareActivity(activityData: {
    type: string;
    title: string;
    description: string;
    metadata?: any;
  }): Promise<SocialActivity> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.USERS.SHARE_ACTIVITY, activityData);
      return response.data;
    } catch (error) {
      console.error('Error sharing activity:', error);
      throw error;
    }
  }

  // Get mutual followers
  async getMutualFollowers(userId: string): Promise<UserFollow[]> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.USERS.MUTUAL_FOLLOWERS}/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting mutual followers:', error);
      throw error;
    }
  }

  // Check if following
  async isFollowing(userId: string): Promise<boolean> {
    try {
      const following = await this.getFollowing();
      return following.some(follow => follow.following.id === userId);
    } catch (error) {
      console.error('Error checking if following:', error);
      return false;
    }
  }

  // Check if followed by
  async isFollowedBy(userId: string): Promise<boolean> {
    try {
      const followers = await this.getFollowers();
      return followers.some(follow => follow.follower.id === userId);
    } catch (error) {
      console.error('Error checking if followed by:', error);
      return false;
    }
  }

  // Get user posts
  async getUserPosts(userId: string): Promise<{ posts: SocialPost[]; pagination: SocialPagination }> {
    try {
      const response = await axiosInstance.get(`/users/${userId}/posts`);
      return response.data;
    } catch (error) {
      console.error('Error getting user posts:', error);
      throw error;
    }
  }

  // Create post
  async createPost(postData: CreatePostData): Promise<SocialPost> {
    try {
      const response = await axiosInstance.post('/posts', postData);
      return response.data;
    } catch (error) {
      console.error('Error creating post:', error);
      throw error;
    }
  }

  // Update post
  async updatePost(id: string, updateData: UpdatePostData): Promise<SocialPost> {
    try {
      const response = await axiosInstance.put(`/posts/${id}`, updateData);
      return response.data;
    } catch (error) {
      console.error('Error updating post:', error);
      throw error;
    }
  }

  // Delete post
  async deletePost(id: string): Promise<void> {
    try {
      await axiosInstance.delete(`/posts/${id}`);
    } catch (error) {
      console.error('Error deleting post:', error);
      throw error;
    }
  }

  // Like post
  async likePost(postId: string): Promise<{ postId: string; message: string }> {
    try {
      const response = await axiosInstance.post(`/posts/${postId}/like`);
      return { postId, ...response.data };
    } catch (error) {
      console.error('Error liking post:', error);
      throw error;
    }
  }

  // Unlike post
  async unlikePost(postId: string): Promise<{ postId: string; message: string }> {
    try {
      const response = await axiosInstance.delete(`/posts/${postId}/like`);
      return { postId, ...response.data };
    } catch (error) {
      console.error('Error unliking post:', error);
      throw error;
    }
  }

  // Comment on post
  async commentOnPost(postId: string, comment: string): Promise<SocialComment> {
    try {
      const response = await axiosInstance.post(`/posts/${postId}/comments`, { content: comment });
      return response.data;
    } catch (error) {
      console.error('Error commenting on post:', error);
      throw error;
    }
  }
}

export const socialService = new SocialService();
export default socialService; 