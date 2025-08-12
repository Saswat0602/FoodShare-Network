import AsyncStorage from '@react-native-async-storage/async-storage';
import { resetAuth } from '../redux/slices/authSlice';
import { AppDispatch } from '../redux/store';
import googleSignInService from '../services/googleSignInService';

/**
 * Local logout function - clears tokens and state without backend call
 * @param dispatch Redux dispatch function
 */
export const performLocalLogout = async (dispatch: AppDispatch): Promise<void> => {
  console.log('🔐 Performing local logout...');
  
  try {
    // Sign out from Google if signed in
    const isGoogleSignedIn = await googleSignInService.isSignedIn();
    if (isGoogleSignedIn) {
      await googleSignInService.signOut();
      console.log('✅ Signed out from Google');
    }
  } catch (error) {
    console.error('Google sign out error:', error);
  }

  try {
    // Clear all authentication data from AsyncStorage
    await AsyncStorage.multiRemove([
      'accessToken',
      'refreshToken', 
      'user',
      'authState',
      'userPreferences',
      'lastLoginTime'
    ]);
    console.log('✅ AsyncStorage cleared');
    
    // Reset Redux auth state
    dispatch(resetAuth());
    console.log('✅ Redux auth state reset');
    
    console.log('✅ Local logout completed successfully');
  } catch (error) {
    console.error('Error during local logout:', error);
    throw error;
  }
};

/**
 * Check if user is authenticated by checking for access token
 */
export const isAuthenticated = async (): Promise<boolean> => {
  try {
    const token = await AsyncStorage.getItem('accessToken');
    return !!token;
  } catch (error) {
    console.error('Error checking authentication status:', error);
    return false;
  }
};

/**
 * Get stored access token
 */
export const getAccessToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('accessToken');
  } catch (error) {
    console.error('Error getting access token:', error);
    return null;
  }
};

/**
 * Get stored refresh token
 */
export const getRefreshToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('refreshToken');
  } catch (error) {
    console.error('Error getting refresh token:', error);
    return null;
  }
};

/**
 * Get stored user data
 */
export const getStoredUser = async (): Promise<any | null> => {
  try {
    const userData = await AsyncStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Error getting stored user:', error);
    return null;
  }
};
