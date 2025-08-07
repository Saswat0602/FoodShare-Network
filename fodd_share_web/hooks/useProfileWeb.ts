import { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { AppDispatch } from '../redux/store';
import userService from '../services/userService';
import { updateProfile } from '../redux/slices/profileSlice';

export const useProfileWeb = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get user profile
  const getUserProfile = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.getUserProfile(userId);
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
  const updateUserProfile = useCallback(async (userId: string, profileData: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.updateProfile(userId, profileData);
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

  // Upload avatar
  const uploadAvatar = useCallback(async (userId: string, imageFile: File) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.uploadAvatar(userId, imageFile);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to upload avatar.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user statistics
  const getUserStats = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.getUserStats(userId);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch user stats.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get user achievements
  const getUserAchievements = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.getUserAchievements(userId);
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
    getUserProfile,
    updateUserProfile,
    uploadAvatar,
    getUserStats,
    getUserAchievements,
    clearError: () => setError(null),
  };
}; 