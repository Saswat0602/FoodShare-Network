import { useState, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import socialService, {
  SocialPost,
  SocialFeed,
  SocialRecommendation,
  SocialNotification,
  SocialSettings,
  SocialStats,
  SocialLeaderboard,
  SocialChallenge,
  SocialGroup,
  SocialEvent,
  FollowRelationship,
  ActivityData,
} from '../services/socialService';
import { RootState } from '../redux/store';

export const useSocial = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [socialFeed, setSocialFeed] = useState<SocialFeed | null>(null);
  const [followers, setFollowers] = useState<FollowRelationship[]>([]);
  const [following, setFollowing] = useState<FollowRelationship[]>([]);
  const [recommendations, setRecommendations] = useState<SocialRecommendation[]>([]);
  const [notifications, setNotifications] = useState<SocialNotification[]>([]);
  const [settings, setSettings] = useState<SocialSettings | null>(null);
  const [stats, setStats] = useState<SocialStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<SocialLeaderboard | null>(null);
  const [challenges, setChallenges] = useState<SocialChallenge[]>([]);
  const [groups, setGroups] = useState<SocialGroup[]>([]);
  const [events, setEvents] = useState<SocialEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Follow user
  const followUser = useCallback(async (userId: string): Promise<FollowRelationship> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const relationship = await socialService.followUser(userId);
      // Update following list
      setFollowing(prev => [relationship, ...prev]);
      return relationship;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to follow user';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Unfollow user
  const unfollowUser = useCallback(async (userId: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await socialService.unfollowUser(userId);
      // Remove from following list
      setFollowing(prev => prev.filter(follow => follow.following.id !== userId));
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to unfollow user';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get followers
  const getFollowers = useCallback(async (page: number = 1, limit: number = 20): Promise<FollowRelationship[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const response = await socialService.getFollowers(page, limit);
      if (page === 1) {
        setFollowers(response.followers);
      } else {
        setFollowers(prev => [...prev, ...response.followers]);
      }
      return response.followers;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get followers';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get following
  const getFollowing = useCallback(async (page: number = 1, limit: number = 20): Promise<FollowRelationship[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const response = await socialService.getFollowing(page, limit);
      if (page === 1) {
        setFollowing(response.following);
      } else {
        setFollowing(prev => [...prev, ...response.following]);
      }
      return response.following;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get following';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get mutual followers
  const getMutualFollowers = useCallback(async (userId: string): Promise<FollowRelationship[]> => {
    setLoading(true);
    setError(null);
    try {
      const mutual = await socialService.getMutualFollowers(userId);
      return mutual;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get mutual followers';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get social feed
  const getSocialFeed = useCallback(async (page: number = 1, limit: number = 20): Promise<SocialFeed> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const feed = await socialService.getSocialFeed(page, limit);
      if (page === 1) {
        setSocialFeed(feed);
      } else {
        setSocialFeed(prev => prev ? {
          ...prev,
          posts: [...prev.posts, ...feed.posts],
          pagination: feed.pagination,
        } : feed);
      }
      return feed;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get social feed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get social recommendations
  const getSocialRecommendations = useCallback(async (): Promise<SocialRecommendation[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const recommendations = await socialService.getSocialRecommendations();
      setRecommendations(recommendations);
      return recommendations;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get social recommendations';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get social notifications
  const getSocialNotifications = useCallback(async (page: number = 1, limit: number = 20): Promise<SocialNotification[]> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const response = await socialService.getSocialNotifications(page, limit);
      if (page === 1) {
        setNotifications(response.notifications);
      } else {
        setNotifications(prev => [...prev, ...response.notifications]);
      }
      return response.notifications;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get social notifications';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get social settings
  const getSocialSettings = useCallback(async (): Promise<SocialSettings> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const socialSettings = await socialService.getSocialSettings();
      setSettings(socialSettings);
      return socialSettings;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get social settings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Update social settings
  const updateSocialSettings = useCallback(async (newSettings: Partial<SocialSettings>): Promise<SocialSettings> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const updatedSettings = await socialService.updateSocialSettings(newSettings);
      setSettings(updatedSettings);
      return updatedSettings;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update social settings';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get social stats
  const getSocialStats = useCallback(async (): Promise<SocialStats> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const socialStats = await socialService.getSocialStats();
      setStats(socialStats);
      return socialStats;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get social stats';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Get social leaderboard
  const getSocialLeaderboard = useCallback(async (period: 'daily' | 'weekly' | 'monthly' | 'all-time' = 'weekly'): Promise<SocialLeaderboard> => {
    setLoading(true);
    setError(null);
    try {
      const leaderboardData = await socialService.getSocialLeaderboard(period);
      setLeaderboard(leaderboardData);
      return leaderboardData;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get social leaderboard';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get social challenges
  const getSocialChallenges = useCallback(async (): Promise<SocialChallenge[]> => {
    setLoading(true);
    setError(null);
    try {
      const challengesData = await socialService.getSocialChallenges();
      setChallenges(challengesData);
      return challengesData;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get social challenges';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get social groups
  const getSocialGroups = useCallback(async (): Promise<SocialGroup[]> => {
    setLoading(true);
    setError(null);
    try {
      const groupsData = await socialService.getSocialGroups();
      setGroups(groupsData);
      return groupsData;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get social groups';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get social events
  const getSocialEvents = useCallback(async (): Promise<SocialEvent[]> => {
    setLoading(true);
    setError(null);
    try {
      const eventsData = await socialService.getSocialEvents();
      setEvents(eventsData);
      return eventsData;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to get social events';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Share activity
  const shareActivity = useCallback(async (activityData: ActivityData): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await socialService.shareActivity(activityData);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to share activity';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Join social group
  const joinSocialGroup = useCallback(async (groupId: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await socialService.joinSocialGroup(groupId);
      // Update groups list
      setGroups(prev => prev.map(group => 
        group.id === groupId ? { ...group, isMember: true, memberCount: group.memberCount + 1 } : group
      ));
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to join social group';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Leave social group
  const leaveSocialGroup = useCallback(async (groupId: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await socialService.leaveSocialGroup(groupId);
      // Update groups list
      setGroups(prev => prev.map(group => 
        group.id === groupId ? { ...group, isMember: false, memberCount: group.memberCount - 1 } : group
      ));
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to leave social group';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Attend social event
  const attendSocialEvent = useCallback(async (eventId: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await socialService.attendSocialEvent(eventId);
      // Update events list
      setEvents(prev => prev.map(event => 
        event.id === eventId ? { ...event, isAttending: true, attendees: event.attendees + 1 } : event
      ));
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to attend social event';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Cancel event attendance
  const cancelEventAttendance = useCallback(async (eventId: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await socialService.cancelEventAttendance(eventId);
      // Update events list
      setEvents(prev => prev.map(event => 
        event.id === eventId ? { ...event, isAttending: false, attendees: event.attendees - 1 } : event
      ));
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to cancel event attendance';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Participate in challenge
  const participateInChallenge = useCallback(async (challengeId: string): Promise<{ message: string }> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await socialService.participateInChallenge(challengeId);
      return result;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to participate in challenge';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Load initial data
  useEffect(() => {
    if (user?.id) {
      getSocialSettings();
      getSocialStats();
      getSocialRecommendations();
      getSocialChallenges();
      getSocialGroups();
      getSocialEvents();
    }
  }, [user?.id, getSocialSettings, getSocialStats, getSocialRecommendations, getSocialChallenges, getSocialGroups, getSocialEvents]);

  return {
    // Data
    socialFeed,
    followers,
    following,
    recommendations,
    notifications,
    settings,
    stats,
    leaderboard,
    challenges,
    groups,
    events,
    
    // Actions
    followUser,
    unfollowUser,
    getFollowers,
    getFollowing,
    getMutualFollowers,
    getSocialFeed,
    getSocialRecommendations,
    getSocialNotifications,
    getSocialSettings,
    updateSocialSettings,
    getSocialStats,
    getSocialLeaderboard,
    getSocialChallenges,
    getSocialGroups,
    getSocialEvents,
    shareActivity,
    joinSocialGroup,
    leaveSocialGroup,
    attendSocialEvent,
    cancelEventAttendance,
    participateInChallenge,
    
    // State
    loading,
    error,
    clearError: () => setError(null),
  };
};

export default useSocial;