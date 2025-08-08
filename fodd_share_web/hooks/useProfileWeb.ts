import { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { AppDispatch } from '../redux/store';
import userService from '../services/userService';
import { updateProfile } from '../redux/slices/profileSlice';
import { UpdateProfileData } from '../services/userService';

export const useProfileWeb = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get current user profile
  const getProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.getProfile();
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch profile.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update user profile
  const updateUserProfile = useCallback(async (profileData: UpdateProfileData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.updateProfile(profileData);
      dispatch(updateProfile(response));
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update profile.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Get public profile
  const getPublicProfile = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.getPublicProfile(userId);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch public profile.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Upload avatar
  const uploadAvatar = useCallback(async (imageUri: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.uploadAvatar(imageUri);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to upload avatar.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user analytics
  const getUserAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.getAnalytics();
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch user analytics.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user achievements
  const getUserAchievements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.getAchievements();
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch achievements.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    getProfile,
    updateUserProfile,
    getPublicProfile,
    uploadAvatar,
    getUserAnalytics,
    getUserAchievements,
    clearError: () => setError(null),
  };
}; 