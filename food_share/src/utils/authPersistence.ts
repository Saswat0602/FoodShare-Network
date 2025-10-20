import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';
import { logger } from './logger';

// Storage keys
const AUTH_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  USER_DATA: 'userData',
  AUTH_STATE: 'authState',
  LEGACY_USER: 'user', // backward compat
} as const;

// Auth state interface for storage
interface StoredAuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

/**
 * Save authentication data to AsyncStorage
 */
export const persistAuthData = async (
  user: User,
  token: string,
  refreshToken: string
): Promise<void> => {
  try {
    
    const authState: StoredAuthState = {
      user,
      token,
      refreshToken,
      isAuthenticated: true,
    };

    const userDataString = JSON.stringify(user);
    const authStateString = JSON.stringify(authState);

    await AsyncStorage.multiSet([
      [AUTH_KEYS.ACCESS_TOKEN, token],
      [AUTH_KEYS.REFRESH_TOKEN, refreshToken],
      [AUTH_KEYS.USER_DATA, userDataString],
      [AUTH_KEYS.AUTH_STATE, authStateString],
      // Backward compatibility
      [AUTH_KEYS.LEGACY_USER, userDataString],
    ]);

  } catch (error) {
    logger.error('❌ Error persisting auth data:', error);
    throw error;
  }
};

/**
 * Load authentication data from AsyncStorage
 */
export const loadAuthData = async (): Promise<StoredAuthState | null> => {
  try {
    
    const [token, refreshToken, userData, authState, legacyUser] = await AsyncStorage.multiGet([
      AUTH_KEYS.ACCESS_TOKEN,
      AUTH_KEYS.REFRESH_TOKEN,
      AUTH_KEYS.USER_DATA,
      AUTH_KEYS.AUTH_STATE,
      AUTH_KEYS.LEGACY_USER,
    ]);

    // Determine user source (new or legacy)
    let userJson = userData[1] || legacyUser[1] || null;

    // Check if we have the minimum required data (tokens)
    if (!token[1] || !refreshToken[1]) {
      await clearAuthData();
      return null;
    }

    // Build state
    let user: User | null = null;
    if (userJson) {
      try {
        user = JSON.parse(userJson);
      } catch (parseError) {
        user = null;
      }
    }

    const loadedAuthState: StoredAuthState = {
      user,
      token: token[1],
      refreshToken: refreshToken[1],
      isAuthenticated: true,
    };

    
    return loadedAuthState;
  } catch (error) {
    logger.error('❌ Error loading auth data:', error);
    // Clear corrupted data
    await clearAuthData();
    return null;
  }
};

/**
 * Clear all authentication data from AsyncStorage
 */
export const clearAuthData = async (): Promise<void> => {
  try {
    
    await AsyncStorage.multiRemove([
      AUTH_KEYS.ACCESS_TOKEN,
      AUTH_KEYS.REFRESH_TOKEN,
      AUTH_KEYS.USER_DATA,
      AUTH_KEYS.AUTH_STATE,
      AUTH_KEYS.LEGACY_USER,
    ]);
  } catch (error) {
    logger.error('❌ Error clearing auth data:', error);
    throw error;
  }
};

/**
 * Get stored access token
 */
export const getStoredAccessToken = async (): Promise<string | null> => {
  try {
    const token = await AsyncStorage.getItem(AUTH_KEYS.ACCESS_TOKEN);
    return token;
  } catch (error) {
    logger.error('❌ Error getting stored access token:', error);
    return null;
  }
};

/**
 * Get stored refresh token
 */
export const getStoredRefreshToken = async (): Promise<string | null> => {
  try {
    const token = await AsyncStorage.getItem(AUTH_KEYS.REFRESH_TOKEN);
    return token;
  } catch (error) {
    logger.error('❌ Error getting stored refresh token:', error);
    return null;
  }
};

/**
 * Check if user is authenticated (has valid tokens)
 */
export const isUserAuthenticated = async (): Promise<boolean> => {
  try {
    const token = await getStoredAccessToken();
    const refreshToken = await getStoredRefreshToken();
    const isAuth = !!(token && refreshToken);
    return isAuth;
  } catch (error) {
    logger.error('❌ Error checking authentication status:', error);
    return false;
  }
};

/**
 * Update stored user data
 */
export const updateStoredUserData = async (user: User): Promise<void> => {
  try {
    await AsyncStorage.setItem(AUTH_KEYS.USER_DATA, JSON.stringify(user));
  } catch (error) {
    logger.error('❌ Error updating user data:', error);
    throw error;
  }
};

/**
 * Update stored tokens
 */
export const updateStoredTokens = async (
  token: string,
  refreshToken: string
): Promise<void> => {
  try {
    
    await AsyncStorage.multiSet([
      [AUTH_KEYS.ACCESS_TOKEN, token],
      [AUTH_KEYS.REFRESH_TOKEN, refreshToken],
    ]);
  } catch (error) {
    logger.error('❌ Error updating tokens:', error);
    throw error;
  }
};
