import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import socialService from '../services/socialService';
import { 
  UserFollow,
  FollowStats,
  SocialActivity,
  SocialFeed,
  SocialProfile,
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

export const useSocial = () => {
  const [followers, setFollowers] = useState<UserFollow[]>([]);
  const [following, setFollowing] = useState<UserFollow[]>([]);
  const [followStats, setFollowStats] = useState<FollowStats | null>(null);
  const [socialFeed, setSocialFeed] = useState<SocialFeed | null>(null);
  const [recommendations, setRecommendations] = useState<SocialRecommendation[]>([]);
  const [notifications, setNotifications] = useState<SocialNotification[]>([]);
  const [settings, setSettings] = useState<SocialSettings | null>(null);
  const [stats, setStats] = useState<SocialStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<SocialLeaderboard[]>([]);
  const [challenges, setChallenges] = useState<SocialChallenge[]>([]);
  const [groups, setGroups] = useState<SocialGroup[]>([]);
  const [events, setEvents] = useState<SocialEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const user = useSelector((state: RootState) => state.auth.user);

  // Follow/Unfollow functionality
  const followUser = useCallback(async (followingId: string): Promise<UserFollow | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const result = await socialService.followUser(followingId);
      setFollowing(prev => [...prev, result]);
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to follow user');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const unfollowUser = useCallback(async (followingId: string): Promise<boolean> => {
    if (!user) return false;

    setLoading(true);
    setError(null);

    try {
      await socialService.unfollowUser(followingId);
      setFollowing(prev => prev.filter(follow => follow.following.id !== followingId));
      return true;
    } catch (err: any) {
      setError(err.message || 'Failed to unfollow user');
      return false;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Get followers and following
  const getFollowers = useCallback(async (userId?: string): Promise<UserFollow[]> => {
    if (!user) return [];

    setLoading(true);
    setError(null);

    try {
      const result = await socialService.getFollowers(userId);
      if (!userId) {
        setFollowers(result);
      }
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to get followers');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getFollowing = useCallback(async (userId?: string): Promise<UserFollow[]> => {
    if (!user) return [];

    setLoading(true);
    setError(null);

    try {
      const result = await socialService.getFollowing(userId);
      if (!userId) {
        setFollowing(result);
      }
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to get following');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Get follow statistics
  const getFollowStats = useCallback(async (userId: string): Promise<FollowStats | null> => {
    if (!user) return null;

    try {
      const result = await socialService.getFollowStats(userId);
      setFollowStats(result);
      return result;
    } catch (err: any) {
      console.error('Error getting follow stats:', err);
      return null;
    }
  }, [user]);

  // Get social profile
  const getSocialProfile = useCallback(async (userId: string): Promise<SocialProfile | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const result = await socialService.getSocialProfile(userId);
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to get social profile');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Get social feed
  const getSocialFeed = useCallback(async (filters?: SocialFilters): Promise<SocialFeed | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const result = await socialService.getSocialFeed(filters);
      setSocialFeed(result);
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to get social feed');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Get social recommendations
  const getSocialRecommendations = useCallback(async (limit?: number): Promise<SocialRecommendation[]> => {
    if (!user) return [];

    try {
      const result = await socialService.getSocialRecommendations(limit);
      setRecommendations(result);
      return result;
    } catch (err: any) {
      console.error('Error getting social recommendations:', err);
      return [];
    }
  }, [user]);

  // Get social notifications
  const getSocialNotifications = useCallback(async (page?: number, limit?: number): Promise<SocialNotification[]> => {
    if (!user) return [];

    try {
      const result = await socialService.getSocialNotifications(page, limit);
      setNotifications(result);
      return result;
    } catch (err: any) {
      console.error('Error getting social notifications:', err);
      return [];
    }
  }, [user]);

  // Mark notification as read
  const markNotificationAsRead = useCallback(async (notificationId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      await socialService.markNotificationAsRead(notificationId);
      setNotifications(prev => prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, isRead: true }
          : notification
      ));
      return true;
    } catch (err: any) {
      console.error('Error marking notification as read:', err);
      return false;
    }
  }, [user]);

  // Get social settings
  const getSocialSettings = useCallback(async (): Promise<SocialSettings | null> => {
    if (!user) return null;

    try {
      const result = await socialService.getSocialSettings();
      setSettings(result);
      return result;
    } catch (err: any) {
      console.error('Error getting social settings:', err);
      return null;
    }
  }, [user]);

  // Update social settings
  const updateSocialSettings = useCallback(async (newSettings: Partial<SocialSettings>): Promise<SocialSettings | null> => {
    if (!user) return null;

    try {
      const result = await socialService.updateSocialSettings(newSettings);
      setSettings(result);
      return result;
    } catch (err: any) {
      console.error('Error updating social settings:', err);
      return null;
    }
  }, [user]);

  // Get social statistics
  const getSocialStats = useCallback(async (): Promise<SocialStats | null> => {
    if (!user) return null;

    try {
      const result = await socialService.getSocialStats();
      setStats(result);
      return result;
    } catch (err: any) {
      console.error('Error getting social stats:', err);
      return null;
    }
  }, [user]);

  // Get social leaderboard
  const getSocialLeaderboard = useCallback(async (category: string, period: string): Promise<SocialLeaderboard[]> => {
    if (!user) return [];

    try {
      const result = await socialService.getSocialLeaderboard(category, period);
      setLeaderboard(result);
      return result;
    } catch (err: any) {
      console.error('Error getting social leaderboard:', err);
      return [];
    }
  }, [user]);

  // Get social challenges
  const getSocialChallenges = useCallback(async (): Promise<SocialChallenge[]> => {
    if (!user) return [];

    try {
      const result = await socialService.getSocialChallenges();
      setChallenges(result);
      return result;
    } catch (err: any) {
      console.error('Error getting social challenges:', err);
      return [];
    }
  }, [user]);

  // Join social challenge
  const joinSocialChallenge = useCallback(async (challengeId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      await socialService.joinSocialChallenge(challengeId);
      setChallenges(prev => prev.map(challenge => 
        challenge.id === challengeId 
          ? { ...challenge, isParticipating: true }
          : challenge
      ));
      return true;
    } catch (err: any) {
      console.error('Error joining social challenge:', err);
      return false;
    }
  }, [user]);

  // Leave social challenge
  const leaveSocialChallenge = useCallback(async (challengeId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      await socialService.leaveSocialChallenge(challengeId);
      setChallenges(prev => prev.map(challenge => 
        challenge.id === challengeId 
          ? { ...challenge, isParticipating: false }
          : challenge
      ));
      return true;
    } catch (err: any) {
      console.error('Error leaving social challenge:', err);
      return false;
    }
  }, [user]);

  // Get social groups
  const getSocialGroups = useCallback(async (): Promise<SocialGroup[]> => {
    if (!user) return [];

    try {
      const result = await socialService.getSocialGroups();
      setGroups(result);
      return result;
    } catch (err: any) {
      console.error('Error getting social groups:', err);
      return [];
    }
  }, [user]);

  // Join social group
  const joinSocialGroup = useCallback(async (groupId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      await socialService.joinSocialGroup(groupId);
      setGroups(prev => prev.map(group => 
        group.id === groupId 
          ? { ...group, isMember: true }
          : group
      ));
      return true;
    } catch (err: any) {
      console.error('Error joining social group:', err);
      return false;
    }
  }, [user]);

  // Leave social group
  const leaveSocialGroup = useCallback(async (groupId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      await socialService.leaveSocialGroup(groupId);
      setGroups(prev => prev.map(group => 
        group.id === groupId 
          ? { ...group, isMember: false }
          : group
      ));
      return true;
    } catch (err: any) {
      console.error('Error leaving social group:', err);
      return false;
    }
  }, [user]);

  // Get social events
  const getSocialEvents = useCallback(async (): Promise<SocialEvent[]> => {
    if (!user) return [];

    try {
      const result = await socialService.getSocialEvents();
      setEvents(result);
      return result;
    } catch (err: any) {
      console.error('Error getting social events:', err);
      return [];
    }
  }, [user]);

  // Attend social event
  const attendSocialEvent = useCallback(async (eventId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      await socialService.attendSocialEvent(eventId);
      setEvents(prev => prev.map(event => 
        event.id === eventId 
          ? { ...event, isAttending: true }
          : event
      ));
      return true;
    } catch (err: any) {
      console.error('Error attending social event:', err);
      return false;
    }
  }, [user]);

  // Leave social event
  const leaveSocialEvent = useCallback(async (eventId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      await socialService.leaveSocialEvent(eventId);
      setEvents(prev => prev.map(event => 
        event.id === eventId 
          ? { ...event, isAttending: false }
          : event
      ));
      return true;
    } catch (err: any) {
      console.error('Error leaving social event:', err);
      return false;
    }
  }, [user]);

  // Share activity
  const shareActivity = useCallback(async (activityData: {
    type: string;
    title: string;
    description: string;
    metadata?: any;
  }): Promise<SocialActivity | null> => {
    if (!user) return null;

    try {
      const result = await socialService.shareActivity(activityData);
      return result;
    } catch (err: any) {
      console.error('Error sharing activity:', err);
      return null;
    }
  }, [user]);

  // Check if following
  const isFollowing = useCallback(async (userId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      return await socialService.isFollowing(userId);
    } catch (err: any) {
      console.error('Error checking if following:', err);
      return false;
    }
  }, [user]);

  // Check if followed by
  const isFollowedBy = useCallback(async (userId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      return await socialService.isFollowedBy(userId);
    } catch (err: any) {
      console.error('Error checking if followed by:', err);
      return false;
    }
  }, [user]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Refresh social data
  const refreshSocialData = useCallback(async () => {
    if (!user) return;

    await Promise.all([
      getFollowers(),
      getFollowing(),
      getSocialFeed(),
      getSocialRecommendations(),
      getSocialNotifications(),
      getSocialSettings(),
      getSocialStats(),
      getSocialChallenges(),
      getSocialGroups(),
      getSocialEvents(),
    ]);
  }, [user, getFollowers, getFollowing, getSocialFeed, getSocialRecommendations, getSocialNotifications, getSocialSettings, getSocialStats, getSocialChallenges, getSocialGroups, getSocialEvents]);

  // Load initial data
  useEffect(() => {
    if (user) {
      refreshSocialData();
    }
  }, [user, refreshSocialData]);

  return {
    // State
    followers,
    following,
    followStats,
    socialFeed,
    recommendations,
    notifications,
    settings,
    stats,
    leaderboard,
    challenges,
    groups,
    events,
    loading,
    error,

    // Actions
    followUser,
    unfollowUser,
    getFollowers,
    getFollowing,
    getFollowStats,
    getSocialProfile,
    getSocialFeed,
    getSocialRecommendations,
    getSocialNotifications,
    markNotificationAsRead,
    getSocialSettings,
    updateSocialSettings,
    getSocialStats,
    getSocialLeaderboard,
    getSocialChallenges,
    joinSocialChallenge,
    leaveSocialChallenge,
    getSocialGroups,
    joinSocialGroup,
    leaveSocialGroup,
    getSocialEvents,
    attendSocialEvent,
    leaveSocialEvent,
    shareActivity,
    isFollowing,
    isFollowedBy,
    clearError,
    refreshSocialData,
  };
}; 