// Social Features Types
import { User } from './index';

export interface UserFollow {
  id: string;
  followerId: string;
  follower: User;
  followingId: string;
  following: User;
  createdAt: string;
}

export interface FollowStats {
  followersCount: number;
  followingCount: number;
  mutualFollowersCount: number;
}

export interface SocialActivity {
  id: string;
  userId: string;
  user: User;
  type: 'donation' | 'claim' | 'achievement' | 'badge' | 'streak';
  title: string;
  description: string;
  icon?: string;
  color?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface SocialPost {
  id: string;
  userId: string;
  user?: User;
  content: string;
  images?: string[];
  type?: string;
  isLiked?: boolean;
  likesCount?: number;
  commentsCount?: number;
  comments?: Array<{
    id: string;
    userId: string;
    user?: User;
    content: string;
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt?: string;
}

export interface SocialFeed {
  activities: SocialActivity[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SocialProfile {
  user: User;
  followStats: FollowStats;
  isFollowing: boolean;
  isFollowedBy: boolean;
  mutualFollowers: User[];
  recentActivity: SocialActivity[];
}

export interface FollowRequest {
  followerId: string;
  followingId: string;
}

export interface UnfollowRequest {
  followerId: string;
  followingId: string;
}

export interface SocialFilters {
  type?: 'followers' | 'following' | 'mutual';
  page?: number;
  limit?: number;
  search?: string;
}

export interface SocialStats {
  totalFollowers: number;
  totalFollowing: number;
  totalPosts: number;
  totalLikes: number;
  engagement: {
    averageLikes: number;
    averageComments: number;
    totalInteractions: number;
  };
}

export interface SocialRecommendation {
  user: User;
  reason: string;
  mutualFollowers: number;
  commonInterests: string[];
  score: number;
}

export interface SocialNotification {
  id: string;
  type: 'follow' | 'unfollow' | 'achievement' | 'badge' | 'streak' | 'activity';
  title: string;
  message: string;
  userId: string;
  user: User;
  metadata?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

export interface SocialSettings {
  showActivityFeed: boolean;
  allowFollowRequests: boolean;
  showFollowersCount: boolean;
  showFollowingCount: boolean;
  notifyOnFollow: boolean;
  notifyOnAchievement: boolean;
  notifyOnBadge: boolean;
  notifyOnStreak: boolean;
}

export interface SocialStats {
  totalFollowers: number;
  totalFollowing: number;
  totalActivities: number;
  totalAchievements: number;
  totalBadges: number;
  currentStreaks: number;
  impactScore: number;
  communityRank: number;
}

export interface SocialLeaderboard {
  rank: number;
  user: User;
  score: number;
  category: 'donations' | 'claims' | 'volunteer' | 'impact' | 'streaks';
  period: 'daily' | 'weekly' | 'monthly' | 'all_time';
}

export interface SocialChallenge {
  id: string;
  title: string;
  description: string;
  type: 'donation' | 'claim' | 'volunteer' | 'streak';
  goal: number;
  currentProgress: number;
  reward: {
    type: 'badge' | 'achievement' | 'points';
    value: string;
  };
  startDate: string;
  endDate: string;
  participants: number;
  isCompleted: boolean;
  isParticipating: boolean;
}

export interface SocialGroup {
  id: string;
  name: string;
  description: string;
  avatar?: string;
  coverImage?: string;
  memberCount: number;
  isMember: boolean;
  isAdmin: boolean;
  privacy: 'public' | 'private' | 'invite_only';
  category: 'local' | 'charity' | 'volunteer' | 'general';
  createdAt: string;
  updatedAt: string;
}

export interface SocialEvent {
  id: string;
  title: string;
  description: string;
  type: 'donation_drive' | 'volunteer_event' | 'community_meetup' | 'fundraiser';
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  startDate: string;
  endDate: string;
  organizer: User;
  attendees: User[];
  maxAttendees?: number;
  isAttending: boolean;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  createdAt: string;
} 