/**
 * Secure Token Storage Utility
 * Uses react-native-keychain for secure storage of sensitive data
 * Tokens are stored in the device's secure keychain/keystore
 */

import * as Keychain from 'react-native-keychain';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logger } from './logger';

// Keychain service identifiers
const KEYCHAIN_SERVICE = 'FoodShareNetwork';
const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_DATA_KEY = 'user_data';

// Keychain options - Simplified to avoid biometric prompts
const KEYCHAIN_OPTIONS = {
  service: KEYCHAIN_SERVICE,
  // Remove biometric requirements to avoid user prompts
  accessControl: undefined,
  accessGroup: undefined,
  authenticationType: undefined,
  showPrompt: false, // Don't show prompt for background operations
};

/**
 * Store access token securely
 */
export const storeAccessToken = async (token: string): Promise<void> => {
  try {
    await Keychain.setInternetCredentials(
      ACCESS_TOKEN_KEY,
      ACCESS_TOKEN_KEY,
      token,
      KEYCHAIN_OPTIONS
    );
    logger.debug('Access token stored securely', undefined, 'SecureTokenStorage');
  } catch (error) {
    logger.error('Failed to store access token:', error, 'SecureTokenStorage');
    throw new Error('Failed to store access token securely');
  }
};

/**
 * Store refresh token securely
 */
export const storeRefreshToken = async (token: string): Promise<void> => {
  try {
    await Keychain.setInternetCredentials(
      REFRESH_TOKEN_KEY,
      REFRESH_TOKEN_KEY,
      token,
      KEYCHAIN_OPTIONS
    );
    logger.debug('Refresh token stored securely', undefined, 'SecureTokenStorage');
  } catch (error) {
    logger.error('Failed to store refresh token:', error, 'SecureTokenStorage');
    throw new Error('Failed to store refresh token securely');
  }
};

/**
 * Store user data securely (less sensitive than tokens)
 */
export const storeUserData = async (userData: any): Promise<void> => {
  try {
    const userDataString = JSON.stringify(userData);
    await Keychain.setInternetCredentials(
      USER_DATA_KEY,
      USER_DATA_KEY,
      userDataString,
      KEYCHAIN_OPTIONS
    );
    logger.debug('User data stored securely', undefined, 'SecureTokenStorage');
  } catch (error) {
    logger.error('Failed to store user data:', error, 'SecureTokenStorage');
    throw new Error('Failed to store user data securely');
  }
};

/**
 * Get access token from secure storage
 */
export const getAccessToken = async (): Promise<string | null> => {
  try {
    const credentials = await Keychain.getInternetCredentials(ACCESS_TOKEN_KEY);
    
    if (credentials && credentials.password) {
      logger.debug('Access token retrieved from secure storage', undefined, 'SecureTokenStorage');
      return credentials.password;
    }
    
    logger.debug('No access token found in secure storage', undefined, 'SecureTokenStorage');
    return null;
  } catch (error) {
    // Don't log keychain errors to avoid spam - just return null silently
    logger.debug('No access token available (keychain error)', undefined, 'SecureTokenStorage');
    return null;
  }
};

/**
 * Get refresh token from secure storage
 */
export const getRefreshToken = async (): Promise<string | null> => {
  try {
    const credentials = await Keychain.getInternetCredentials(REFRESH_TOKEN_KEY);
    
    if (credentials && credentials.password) {
      logger.debug('Refresh token retrieved from secure storage', undefined, 'SecureTokenStorage');
      return credentials.password;
    }
    
    logger.debug('No refresh token found in secure storage', undefined, 'SecureTokenStorage');
    return null;
  } catch (error) {
    // Don't log keychain errors to avoid spam - just return null silently
    logger.debug('No refresh token available (keychain error)', undefined, 'SecureTokenStorage');
    return null;
  }
};

/**
 * Get user data from secure storage
 */
export const getUserData = async (): Promise<any | null> => {
  try {
    const credentials = await Keychain.getInternetCredentials(USER_DATA_KEY);
    
    if (credentials && credentials.password) {
      const userData = JSON.parse(credentials.password);
      logger.debug('User data retrieved from secure storage', undefined, 'SecureTokenStorage');
      return userData;
    }
    
    logger.debug('No user data found in secure storage', undefined, 'SecureTokenStorage');
    return null;
  } catch (error) {
    // Don't log keychain errors to avoid spam - just return null silently
    logger.debug('No user data available (keychain error)', undefined, 'SecureTokenStorage');
    return null;
  }
};

/**
 * Store all authentication data securely
 */
export const storeAuthData = async (
  user: any,
  accessToken: string,
  refreshToken: string
): Promise<void> => {
  try {
    // Store all data in parallel for better performance
    await Promise.all([
      storeAccessToken(accessToken),
      storeRefreshToken(refreshToken),
      storeUserData(user),
    ]);
    
    logger.debug('All auth data stored securely', undefined, 'SecureTokenStorage');
  } catch (error) {
    logger.error('Failed to store auth data:', error, 'SecureTokenStorage');
    throw new Error('Failed to store authentication data securely');
  }
};

/**
 * Get all authentication data from secure storage
 */
export const getAuthData = async (): Promise<{
  user: any | null;
  accessToken: string | null;
  refreshToken: string | null;
} | null> => {
  try {
    const [user, accessToken, refreshToken] = await Promise.all([
      getUserData(),
      getAccessToken(),
      getRefreshToken(),
    ]);
    
    // Only return data if we have at least tokens
    if (accessToken && refreshToken) {
      logger.debug('Auth data retrieved from secure storage', undefined, 'SecureTokenStorage');
      return {
        user,
        accessToken,
        refreshToken,
      };
    }
    
    logger.debug('No complete auth data found in secure storage', undefined, 'SecureTokenStorage');
    return null;
  } catch (error) {
    // Don't log keychain errors to avoid spam - just return null silently
    logger.debug('No auth data available (keychain error)', undefined, 'SecureTokenStorage');
    return null;
  }
};

/**
 * Clear all authentication data from secure storage
 */
export const clearAuthData = async (): Promise<void> => {
  try {
    // Clear all data in parallel
    await Promise.all([
      Keychain.resetInternetCredentials({ service: ACCESS_TOKEN_KEY }),
      Keychain.resetInternetCredentials({ service: REFRESH_TOKEN_KEY }),
      Keychain.resetInternetCredentials({ service: USER_DATA_KEY }),
    ]);
    
    logger.debug('All auth data cleared from secure storage', undefined, 'SecureTokenStorage');
  } catch (error) {
    logger.error('Failed to clear auth data:', error, 'SecureTokenStorage');
    throw new Error('Failed to clear authentication data');
  }
};

/**
 * Update stored tokens
 */
export const updateTokens = async (
  accessToken: string,
  refreshToken: string
): Promise<void> => {
  try {
    await Promise.all([
      storeAccessToken(accessToken),
      storeRefreshToken(refreshToken),
    ]);
    
    logger.debug('Tokens updated in secure storage', undefined, 'SecureTokenStorage');
  } catch (error) {
    logger.error('Failed to update tokens:', error, 'SecureTokenStorage');
    throw new Error('Failed to update tokens securely');
  }
};

/**
 * Update stored user data
 */
export const updateUserData = async (user: any): Promise<void> => {
  try {
    await storeUserData(user);
    logger.debug('User data updated in secure storage', undefined, 'SecureTokenStorage');
  } catch (error) {
    logger.error('Failed to update user data:', error, 'SecureTokenStorage');
    throw new Error('Failed to update user data securely');
  }
};

/**
 * Check if user is authenticated (has valid tokens)
 */
export const isUserAuthenticated = async (): Promise<boolean> => {
  try {
    const accessToken = await getAccessToken();
    const refreshToken = await getRefreshToken();
    
    const isAuth = !!(accessToken && refreshToken);
    logger.debug('Authentication status checked:', { isAuth }, 'SecureTokenStorage');
    return isAuth;
  } catch (error) {
    // Don't log keychain errors to avoid spam - just return false silently
    logger.debug('Authentication check failed (keychain error)', undefined, 'SecureTokenStorage');
    return false;
  }
};
