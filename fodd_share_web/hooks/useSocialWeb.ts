import { useState, useCallback, useEffect } from 'react';
import { socialService } from '../services/socialService';
import { SocialActivity, SocialFilters, SocialSettings, UserFollow, SocialStats } from '../types/social';

export const useSocialWeb = () => {
  const [feed, setFeed] = useState<SocialActivity[]>([]);
  const [followers, setFollowers] = useState<UserFollow[]>([]);
  const [following, setFollowing] = useState<UserFollow[]>([]);
  const [stats, setStats] = useState<SocialStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  // Fetch social feed
  const getSocialFeed = useCallback(async (filters?: SocialFilters) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.getSocialFeed(filters || {});
      setFeed(response.activities);
      if (response.pagination) {
        setPagination(response.pagination);
      }
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch social feed';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get social recommendations
  const getSocialRecommendations = useCallback(async (limit?: number) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.getSocialRecommendations(limit);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch social recommendations';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get social notifications
  const getSocialNotifications = useCallback(async (page?: number, limit?: number) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.getSocialNotifications(page, limit);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch social notifications';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Mark notification as read
  const markNotificationAsRead = useCallback(async (notificationId: string) => {
    try {
      setError(null);
      const response = await socialService.markNotificationAsRead(notificationId);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to mark notification as read';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Get social settings
  const getSocialSettings = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.getSocialSettings();
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch social settings';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update social settings
  const updateSocialSettings = useCallback(async (settings: SocialSettings) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.updateSocialSettings(settings);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update social settings';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Follow user
  const followUserAction = useCallback(async (userId: string) => {
    try {
      setError(null);
      const response = await socialService.followUser(userId);
      
      // Update following list - Note: This would typically fetch the full user data
      // For now, we'll skip the local update to avoid type issues
      // setFollowing(prev => [...prev, response.following]);
      
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to follow user';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Unfollow user
  const unfollowUserAction = useCallback(async (userId: string) => {
    try {
      setError(null);
      const response = await socialService.unfollowUser(userId);
      
      // Update following list
      setFollowing(prev => prev.filter(user => user.id !== userId));
      
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to unfollow user';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Get followers
  const getFollowers = useCallback(async (userId?: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.getFollowers(userId);
      setFollowers(response);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch followers';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get following
  const getFollowing = useCallback(async (userId?: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.getFollowing(userId);
      setFollowing(response);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch following';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get social statistics
  const getSocialStats = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.getSocialStats();
      setStats(response);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch social stats';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Share activity
  const shareUserActivity = useCallback(async (activityData: { type: string; title: string; description: string; metadata?: Record<string, unknown> }) => {
    try {
      setError(null);
      const response = await socialService.shareActivity(activityData);
      
      // Add shared activity to feed
      setFeed(prev => [response, ...prev]);
      
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to share activity';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Clear error
  const clearSocialError = useCallback(() => {
    setError(null);
  }, []);

  // Auto-fetch social feed on mount
  useEffect(() => {
    if (feed.length === 0 && !isLoading) {
      getSocialFeed();
    }
  }, [feed.length, isLoading, getSocialFeed]);

  // Real-time updates for social feed (web specific)
  useEffect(() => {
    // Set up WebSocket or Server-Sent Events for real-time social updates
    let ws: WebSocket | null = null;

    const connectWebSocket = () => {
      try {
        // Replace with your actual WebSocket endpoint
        const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3000/ws/social';
        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          console.log('Social WebSocket connected');
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            
            switch (data.type) {
              case 'new_post':
                setFeed(prev => [data.payload, ...prev]);
                break;
              case 'post_liked':
                setFeed(prev => prev.map(post => 
                  post.id === data.payload.postId 
                    ? { ...post, likesCount: data.payload.likesCount }
                    : post
                ));
                break;
              case 'new_comment':
                setFeed(prev => prev.map(post => 
                  post.id === data.payload.postId 
                    ? { ...post, commentsCount: data.payload.commentsCount }
                    : post
                ));
                break;
              case 'new_follower':
                setFollowers(prev => [...prev, data.payload]);
                break;
              default:
                console.log('Unknown social event type:', data.type);
            }
          } catch (error) {
            console.error('Error parsing social WebSocket message:', error);
          }
        };

        ws.onerror = (error) => {
          console.error('Social WebSocket error:', error);
        };

        ws.onclose = () => {
          console.log('Social WebSocket connection closed');
          // Retry connection after 5 seconds
          setTimeout(connectWebSocket, 5000);
        };
      } catch (error) {
        console.error('Failed to connect social WebSocket:', error);
        setTimeout(connectWebSocket, 5000);
      }
    };

    // Connect WebSocket
    connectWebSocket();

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, []);

  return {
    // State
    feed,
    followers,
    following,
    stats,
    isLoading,
    error,
    pagination,

    // Actions
    getSocialFeed,
    getSocialRecommendations,
    getSocialNotifications,
    markNotificationAsRead,
    getSocialSettings,
    updateSocialSettings,
    followUserAction,
    unfollowUserAction,
    getFollowers,
    getFollowing,
    getSocialStats,
    shareUserActivity,
    clearSocialError,
  };
};

export default useSocialWeb;
