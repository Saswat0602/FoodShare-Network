import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import {
  fetchSocialFeed,
  fetchUserPosts,
  createSocialPost,
  updateSocialPost,
  deleteSocialPost,
  likePost,
  unlikePost,
  commentOnPost,
  followUser,
  unfollowUser,
  fetchFollowers,
  fetchFollowing,
  fetchSocialStats,
  shareActivity,
  clearError,
} from '../redux/slices/socialSlice';

export const useSocial = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    feed,
    posts,
    connections,
    followers,
    following,
    stats,
    isLoading,
    error,
    pagination,
  } = useSelector((state: RootState) => state.social);

  // Fetch social feed
  const getSocialFeed = useCallback((filters?: any) => {
    dispatch(fetchSocialFeed(filters || {}));
  }, [dispatch]);

  // Get user posts
  const getUserPosts = useCallback((userId: string) => {
    dispatch(fetchUserPosts(userId));
  }, [dispatch]);

  // Create new post
  const createPost = useCallback((postData: any) => {
    return dispatch(createSocialPost(postData));
  }, [dispatch]);

  // Update existing post
  const updatePost = useCallback((id: string, updateData: any) => {
    return dispatch(updateSocialPost({ id, updateData }));
  }, [dispatch]);

  // Delete post
  const deletePost = useCallback((id: string) => {
    return dispatch(deleteSocialPost(id));
  }, [dispatch]);

  // Like a post
  const likePostAction = useCallback((postId: string) => {
    return dispatch(likePost(postId));
  }, [dispatch]);

  // Unlike a post
  const unlikePostAction = useCallback((postId: string) => {
    return dispatch(unlikePost(postId));
  }, [dispatch]);

  // Comment on post
  const addComment = useCallback((postId: string, comment: string) => {
    return dispatch(commentOnPost({ postId, comment }));
  }, [dispatch]);

  // Follow user
  const followUserAction = useCallback((userId: string) => {
    return dispatch(followUser(userId));
  }, [dispatch]);

  // Unfollow user
  const unfollowUserAction = useCallback((userId: string) => {
    return dispatch(unfollowUser(userId));
  }, [dispatch]);

  // Get followers
  const getFollowers = useCallback((userId: string) => {
    dispatch(fetchFollowers(userId));
  }, [dispatch]);

  // Get following
  const getFollowing = useCallback((userId: string) => {
    dispatch(fetchFollowing(userId));
  }, [dispatch]);

  // Get social statistics
  const getSocialStats = useCallback(() => {
    dispatch(fetchSocialStats());
  }, [dispatch]);

  // Share activity
  const shareUserActivity = useCallback((activityData: any) => {
    return dispatch(shareActivity(activityData));
  }, [dispatch]);

  // Clear error
  const clearSocialError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Auto-fetch social feed on mount
  useEffect(() => {
    if (feed.length === 0 && !isLoading) {
      // Call dispatch directly instead of using getSocialFeed to prevent infinite loop
      dispatch(fetchSocialFeed({}));
    }
  }, [feed.length, isLoading, dispatch]); // Remove getSocialFeed dependency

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

export default useSocial;