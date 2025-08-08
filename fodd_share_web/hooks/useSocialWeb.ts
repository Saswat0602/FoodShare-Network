import { useState, useCallback, useEffect } from 'react';
import { socialService } from '../services/socialService';

export const useSocialWeb = () => {
  const [feed, setFeed] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [connections, setConnections] = useState<any[]>([]);
  const [followers, setFollowers] = useState<any[]>([]);
  const [following, setFollowing] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  // Fetch social feed
  const getSocialFeed = useCallback(async (filters?: any) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.getSocialFeed(filters || {});
      setFeed(response.data);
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

  // Get user posts
  const getUserPosts = useCallback(async (userId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.getUserPosts(userId);
      setPosts(response.data);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch user posts';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Create new post
  const createPost = useCallback(async (postData: any) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.createPost(postData);
      
      // Add the new post to the feed
      setFeed(prev => [response.data, ...prev]);
      setPosts(prev => [response.data, ...prev]);
      
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create post';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update existing post
  const updatePost = useCallback(async (id: string, updateData: any) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.updatePost(id, updateData);
      
      // Update post in feed and posts
      const updatePostInArray = (posts: any[]) => 
        posts.map(post => post.id === id ? { ...post, ...response.data } : post);
      
      setFeed(updatePostInArray);
      setPosts(updatePostInArray);
      
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update post';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Delete post
  const deletePost = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      await socialService.deletePost(id);
      
      // Remove post from feed and posts
      setFeed(prev => prev.filter(post => post.id !== id));
      setPosts(prev => prev.filter(post => post.id !== id));
      
      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete post';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Like a post
  const likePostAction = useCallback(async (postId: string) => {
    try {
      setError(null);
      const response = await socialService.likePost(postId);
      
      // Update post like status in feed and posts
      const updateLike = (posts: any[]) => 
        posts.map(post => 
          post.id === postId 
            ? { ...post, isLiked: true, likesCount: (post.likesCount || 0) + 1 }
            : post
        );
      
      setFeed(updateLike);
      setPosts(updateLike);
      
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to like post';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Unlike a post
  const unlikePostAction = useCallback(async (postId: string) => {
    try {
      setError(null);
      const response = await socialService.unlikePost(postId);
      
      // Update post like status in feed and posts
      const updateUnlike = (posts: any[]) => 
        posts.map(post => 
          post.id === postId 
            ? { ...post, isLiked: false, likesCount: Math.max(0, (post.likesCount || 0) - 1) }
            : post
        );
      
      setFeed(updateUnlike);
      setPosts(updateUnlike);
      
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to unlike post';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Comment on post
  const addComment = useCallback(async (postId: string, comment: string) => {
    try {
      setError(null);
      const response = await socialService.commentOnPost(postId, comment);
      
      // Update post comment count in feed and posts
      const updateComment = (posts: any[]) => 
        posts.map(post => 
          post.id === postId 
            ? { ...post, commentsCount: (post.commentsCount || 0) + 1 }
            : post
        );
      
      setFeed(updateComment);
      setPosts(updateComment);
      
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add comment';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Follow user
  const followUserAction = useCallback(async (userId: string) => {
    try {
      setError(null);
      const response = await socialService.followUser(userId);
      
      // Update following list
      setFollowing(prev => [...prev, { id: userId }]);
      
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
  const getFollowers = useCallback(async (userId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.getFollowers(userId);
      setFollowers(response.data);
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
  const getFollowing = useCallback(async (userId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await socialService.getFollowing(userId);
      setFollowing(response.data);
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
      setStats(response.data);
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
  const shareUserActivity = useCallback(async (activityData: any) => {
    try {
      setError(null);
      const response = await socialService.shareActivity(activityData);
      
      // Add shared activity to feed
      setFeed(prev => [response.data, ...prev]);
      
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
    posts,
    connections,
    followers,
    following,
    stats,
    isLoading,
    error,
    pagination,

    // Actions
    getSocialFeed,
    getUserPosts,
    createPost,
    updatePost,
    deletePost,
    likePostAction,
    unlikePostAction,
    addComment,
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
