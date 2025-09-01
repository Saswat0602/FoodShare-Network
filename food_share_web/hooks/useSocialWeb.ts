import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import socialService from '../services/socialService';
import {
  fetchSocialFeed,
  fetchSocialRecommendations,
  fetchSocialNotifications,
  markNotificationAsRead,
  fetchSocialSettings,
  updateSocialSettings,
  followUser,
  unfollowUser,
  fetchFollowers,
  fetchFollowing,
  clearError,
} from '../redux/slices/socialSlice';
import { SocialFilters, SocialSettings } from '../types/social';

export const useSocialWeb = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { feed, followers, following, stats, isLoading, error, pagination } = useSelector(
    (state: RootState) => state.social
  );

  // Fetch social feed
  const getFeed = useCallback(
    async (filters?: SocialFilters) => {
      return dispatch(fetchSocialFeed(filters as any || {}));
    },
    [dispatch]
  );

  // Get social recommendations
  const getRecommendations = useCallback(
    async (limit?: number) => {
      return dispatch(fetchSocialRecommendations(limit));
    },
    [dispatch]
  );

  // Get social notifications
  const getNotifications = useCallback(
    async (page?: number, limit?: number) => {
      return dispatch(fetchSocialNotifications({ page, limit }));
    },
    [dispatch]
  );

  // Mark notification as read
  const markAsRead = useCallback(
    async (notificationId: string) => {
      return dispatch(markNotificationAsRead(notificationId));
    },
    [dispatch]
  );

  // Get social settings
  const getSettings = useCallback(
    async () => {
      return dispatch(fetchSocialSettings());
    },
    [dispatch]
  );

  // Update social settings
  const updateSettings = useCallback(
    async (settings: SocialSettings) => {
      return dispatch(updateSocialSettings(settings as any));
    },
    [dispatch]
  );

  // Follow user
  const followUserById = useCallback(
    async (userId: string) => {
      return dispatch(followUser(userId));
    },
    [dispatch]
  );

  // Unfollow user
  const unfollowUserById = useCallback(
    async (userId: string) => {
      return dispatch(unfollowUser(userId));
    },
    [dispatch]
  );

  // Get followers
  const getFollowersList = useCallback(
    async (userId: string) => {
      return dispatch(fetchFollowers(userId));
    },
    [dispatch]
  );

  // Get following
  const getFollowingList = useCallback(
    async (userId: string) => {
      return dispatch(fetchFollowing(userId));
    },
    [dispatch]
  );

  // Share social activity (service call only)
  const shareActivity = useCallback(
    async (activityData: { type: string; title: string; description: string; metadata?: Record<string, unknown> }) => {
      try {
        return await socialService.shareActivity(activityData);
      } catch (error: any) {
        console.error('Error sharing social activity:', error);
        throw error;
      }
    },
    []
  );





  // Clear error
  const clearSocialError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    // State
    feed,
    followers,
    following,
    stats,
    isLoading,
    error,
    pagination,
    loading: isLoading, // Alias for backward compatibility

    // Redux actions
    getSocialFeed: getFeed,
    getSocialRecommendations: getRecommendations,
    getSocialNotifications: getNotifications,
    markNotificationAsRead: markAsRead,
    getSocialSettings: getSettings,
    updateSocialSettings: updateSettings,
    followUser: followUserById,
    unfollowUser: unfollowUserById,
    getFollowers: getFollowersList,
    getFollowing: getFollowingList,

    // Service calls
    shareActivity,

    // Utility actions
    clearError: clearSocialError,
  };
};
