import { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import authService from '../services/authService';
import userService from '../services/userService';

import { logger } from '../utils/logger';
import {  LoginCredentials,
  RegisterData,
  ForgotPasswordData,
  ResetPasswordData,
  VerifyOTPData,
  GoogleLoginData,
  RefreshTokenData,
} from '../types/auth';
import { AddressData } from '../types/user';
import {
  loginUser,
  registerUser,
  logoutUser,
  refreshToken,
  getCurrentUser,
  restoreAuthState,
  clearError,
} from '../redux/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, token, isAuthenticated, isLoading, error } = useSelector(
    (state: RootState) => state.auth
  );

  // Login
  const login = useCallback(
    async (credentials: LoginCredentials) => {
      return dispatch(loginUser(credentials));
    },
    [dispatch]
  );

  // Register
  const register = useCallback(
    async (userData: RegisterData) => {
      return dispatch(registerUser(userData));
    },
    [dispatch]
  );

  // Logout
  const logout = useCallback(async () => {
    return dispatch(logoutUser());
  }, [dispatch]);

  // Refresh token
  const refreshAuthToken = useCallback(
    async (refreshTokenData: RefreshTokenData) => {
      return dispatch(refreshToken(refreshTokenData.refreshToken));
    },
    [dispatch]
  );

  // Get current user
  const getCurrentUserProfile = useCallback(async () => {
    try {
      const userData = await userService.getCurrentUser();
      dispatch(getCurrentUser.fulfilled(userData, '', undefined));
      return userData;
    } catch (error: any) {
      logger.error('Error getting current user:', error);
      throw error;
    }
  }, [dispatch]);

  // Update profile
  const updateProfile = useCallback(async (userData: Partial<any>) => {
    try {
      const updatedProfile = await userService.updateUserProfile(userData as any);
      // Re-fetch full user to keep store in sync
      const userDataFull = await userService.getCurrentUser();
      dispatch(getCurrentUser.fulfilled(userDataFull, '', undefined));
      return updatedProfile;
    } catch (error: any) {
      logger.error('Error updating profile:', error);
      throw error;
    }
  }, [dispatch]);

  // Forgot password
  const forgotPassword = useCallback(async (data: ForgotPasswordData) => {
    try {
      return await authService.forgotPassword(data);
    } catch (error: any) {
      logger.error('Error in forgot password:', error);
      throw error;
    }
  }, []);

  // Reset password
  const resetPassword = useCallback(async (data: ResetPasswordData) => {
    try {
      return await authService.resetPassword(data);
    } catch (error: any) {
      logger.error('Error in reset password:', error);
      throw error;
    }
  }, []);

  // Verify OTP
  const verifyOTP = useCallback(async (data: VerifyOTPData) => {
    try {
      return await authService.verifyOTP(data);
    } catch (error: any) {
      logger.error('Error in verify OTP:', error);
      throw error;
    }
  }, []);

  // Google login
  const googleLogin = useCallback(async (data: GoogleLoginData) => {
    try {
      return await authService.googleLogin(data);
    } catch (error: any) {
      logger.error('Error in Google login:', error);
      throw error;
    }
  }, []);

  // Restore auth state
  const restoreAuth = useCallback(
    async () => {
      return dispatch(restoreAuthState());
    },
    [dispatch]
  );

  // Get user addresses
  const getUserAddresses = useCallback(async () => {
    try {
      return await userService.getUserAddresses();
    } catch (error: any) {
      logger.error('Error getting user addresses:', error);
      throw error;
    }
  }, []);

  // Add address
  const addAddress = useCallback(async (addressData: AddressData) => {
    try {
      return await userService.addAddress(addressData);
    } catch (error: any) {
      logger.error('Error adding address:', error);
      throw error;
    }
  }, []);

  // Update address
  const updateAddress = useCallback(async (addressId: string, addressData: AddressData) => {
    try {
      return await userService.updateAddress(addressId, addressData);
    } catch (error: any) {
      logger.error('Error updating address:', error);
      throw error;
    }
  }, []);

  // Delete address
  const deleteAddress = useCallback(async (addressId: string) => {
    try {
      return await userService.deleteAddress(addressId);
    } catch (error: any) {
      logger.error('Error deleting address:', error);
      throw error;
    }
  }, []);

  // Get available roles
  const getAvailableRoles = useCallback(async () => {
    try {
      return await userService.getAvailableRoles();
    } catch (error: any) {
      logger.error('Error getting available roles:', error);
      throw error;
    }
  }, []);

  // Change role
  const changeRole = useCallback(async (roleData: { newRole: string; reason?: string; updateCapabilities?: boolean }) => {
    try {
      const result = await userService.changeRole(roleData);
      // Refresh user data after role change
      await getCurrentUserProfile();
      return result;
    } catch (error: any) {
      logger.error('Error changing role:', error);
      throw error;
    }
  }, [getCurrentUserProfile]);

  // Clear error
  const clearAuthError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    // State
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    loading: isLoading, // Alias for backward compatibility

    // Auth actions
    login,
    register,
    logout,
    refreshAuthToken,
    forgotPassword,
    resetPassword,
    verifyOTP,
    googleLogin,
    restoreAuth,

    // User actions
    getCurrentUser: getCurrentUserProfile,
    updateProfile,
    getUserAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    getAvailableRoles,
    changeRole,

    // Utility actions
    clearError: clearAuthError,
  };
}; 