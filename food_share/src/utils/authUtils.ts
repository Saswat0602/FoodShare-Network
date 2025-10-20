import { AppDispatch } from '../redux/store';
import { resetAuth } from '../redux/slices/authSlice';
import googleSignInService from '../services/googleSignInService';
import { clearAuthData } from './authPersistence';
import { logger } from './logger';

/**
 * Local logout function - clears tokens and state without backend call
 * @param dispatch Redux dispatch function
 */
export const performLocalLogout = async (dispatch: AppDispatch): Promise<void> => {
  logger.debug('🔐 Performing local logout...');
  
  try {
    // Sign out from Google if signed in
    const isGoogleSignedIn = await googleSignInService.isSignedIn();
    if (isGoogleSignedIn) {
      await googleSignInService.signOut();
      logger.debug('✅ Signed out from Google');
    }
  } catch (error) {
    logger.error('Google sign out error:', error);
  }

  try {
    // Clear all authentication data from AsyncStorage
    await clearAuthData();
    logger.debug('✅ AsyncStorage cleared');
    
    // Reset Redux auth state
    dispatch(resetAuth());
    logger.debug('✅ Redux auth state reset');
    
    logger.debug('✅ Local logout completed successfully');
  } catch (error) {
    logger.error('Error during local logout:', error);
    throw error;
  }
};

/**
 * Check if user is authenticated by checking for stored tokens
 */
export const isAuthenticated = async (): Promise<boolean> => {
  try {
    const { getStoredAccessToken, getStoredRefreshToken } = await import('./authPersistence');
    const token = await getStoredAccessToken();
    const refreshToken = await getStoredRefreshToken();
    return !!(token && refreshToken);
  } catch (error) {
    logger.error('Error checking authentication:', error);
    return false;
  }
};

/**
 * Get stored access token
 */
export const getAccessToken = async (): Promise<string | null> => {
  try {
    const { getStoredAccessToken } = await import('./authPersistence');
    return await getStoredAccessToken();
  } catch (error) {
    logger.error('Error getting access token:', error);
    return null;
  }
};

/**
 * Get stored refresh token
 */
export const getRefreshToken = async (): Promise<string | null> => {
  try {
    const { getStoredRefreshToken } = await import('./authPersistence');
    return await getStoredRefreshToken();
  } catch (error) {
    logger.error('Error getting refresh token:', error);
    return null;
  }
};

/**
 * Validate token format (basic validation)
 */
export const isValidToken = (token: string): boolean => {
  if (!token || typeof token !== 'string') {
    return false;
  }
  
  // Basic JWT format validation (3 parts separated by dots)
  const parts = token.split('.');
  if (parts.length !== 3) {
    return false;
  }
  
  // Check if parts are not empty
  return parts.every(part => part.length > 0);
};

/**
 * Check if token is expired (basic check)
 */
export const isTokenExpired = (token: string): boolean => {
  try {
    if (!isValidToken(token)) {
      return true;
    }
    
    // Decode JWT payload (second part)
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Math.floor(Date.now() / 1000);
    
    return payload.exp < currentTime;
  } catch (error) {
    logger.error('Error checking token expiration:', error);
    return true;
  }
};
