import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';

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
    console.log('💾 Persisting auth data...');
    console.log('  - User ID:', (user as any)?.id || (user as any)?._id || 'unknown');
    console.log('  - User object:', JSON.stringify(user, null, 2));
    console.log('  - Token length:', token.length);
    console.log('  - Refresh token length:', refreshToken.length);
    
    const authState: StoredAuthState = {
      user,
      token,
      refreshToken,
      isAuthenticated: true,
    };

    const userDataString = JSON.stringify(user);
    const authStateString = JSON.stringify(authState);

    console.log('💾 Storing data:');
    console.log('  - User data string length:', userDataString.length);
    console.log('  - Auth state string length:', authStateString.length);

    await AsyncStorage.multiSet([
      [AUTH_KEYS.ACCESS_TOKEN, token],
      [AUTH_KEYS.REFRESH_TOKEN, refreshToken],
      [AUTH_KEYS.USER_DATA, userDataString],
      [AUTH_KEYS.AUTH_STATE, authStateString],
      // Backward compatibility
      [AUTH_KEYS.LEGACY_USER, userDataString],
    ]);

    // Verify storage was successful
    const [storedToken, storedRefreshToken, storedUserData, storedAuthState, legacyUser] = await AsyncStorage.multiGet([
      AUTH_KEYS.ACCESS_TOKEN,
      AUTH_KEYS.REFRESH_TOKEN,
      AUTH_KEYS.USER_DATA,
      AUTH_KEYS.AUTH_STATE,
      AUTH_KEYS.LEGACY_USER,
    ]);

    console.log('✅ Verification after storage:');
    console.log('  - Access token stored:', !!storedToken[1]);
    console.log('  - Refresh token stored:', !!storedRefreshToken[1]);
    console.log('  - User data stored:', !!storedUserData[1]);
    console.log('  - Legacy user stored:', !!legacyUser[1]);
    console.log('  - Auth state stored:', !!storedAuthState[1]);

    if (storedUserData[1] || legacyUser[1]) {
      try {
        const parsedUser = JSON.parse(storedUserData[1] || legacyUser[1]!);
        console.log('  - Parsed user data:', JSON.stringify(parsedUser, null, 2));
      } catch (parseError) {
        console.error('❌ Error parsing stored user data:', parseError);
      }
    }

    console.log('✅ Auth data persisted successfully');
  } catch (error) {
    console.error('❌ Error persisting auth data:', error);
    throw error;
  }
};

/**
 * Load authentication data from AsyncStorage
 */
export const loadAuthData = async (): Promise<StoredAuthState | null> => {
  try {
    console.log('📂 Loading auth data from storage...');
    
    const [token, refreshToken, userData, authState, legacyUser] = await AsyncStorage.multiGet([
      AUTH_KEYS.ACCESS_TOKEN,
      AUTH_KEYS.REFRESH_TOKEN,
      AUTH_KEYS.USER_DATA,
      AUTH_KEYS.AUTH_STATE,
      AUTH_KEYS.LEGACY_USER,
    ]);

    console.log('📂 Storage check results:');
    console.log('  - Access token exists:', !!token[1]);
    console.log('  - Refresh token exists:', !!refreshToken[1]);
    console.log('  - User data exists:', !!userData[1]);
    console.log('  - Legacy user exists:', !!legacyUser[1]);
    console.log('  - Auth state exists:', !!authState[1]);

    // More detailed logging
    if (token[1]) {
      console.log('  - Access token length:', token[1].length);
      console.log('  - Access token preview:', token[1].substring(0, 20) + '...');
    }
    if (refreshToken[1]) {
      console.log('  - Refresh token length:', refreshToken[1].length);
      console.log('  - Refresh token preview:', refreshToken[1].substring(0, 20) + '...');
    }

    // Determine user source (new or legacy)
    let userJson = userData[1] || legacyUser[1] || null;
    if (userJson) {
      console.log('  - User data length:', userJson.length);
      console.log('  - User data preview:', userJson.substring(0, 100) + '...');
      try {
        const parsedUser = JSON.parse(userJson);
        console.log('  - Parsed user data:', JSON.stringify(parsedUser, null, 2));
      } catch (parseError) {
        console.error('❌ Error parsing user data:', parseError);
      }
    }

    // Check if we have the minimum required data (tokens)
    if (!token[1] || !refreshToken[1]) {
      console.log('⚠️ Missing required tokens, clearing storage');
      await clearAuthData();
      return null;
    }

    // Build state
    let user: User | null = null;
    if (userJson) {
      try {
        user = JSON.parse(userJson);
        console.log('✅ User data loaded successfully');
      } catch (parseError) {
        console.error('❌ Error parsing user data, will try to fetch from server:', parseError);
        user = null;
      }
    } else {
      console.log('⚠️ User data missing, but tokens exist - will try to fetch user from server');
    }

    const loadedAuthState: StoredAuthState = {
      user,
      token: token[1],
      refreshToken: refreshToken[1],
      isAuthenticated: true,
    };

    console.log('✅ Auth data loaded successfully');
    console.log('  - User ID:', (user as any)?.id || (user as any)?._id || 'null');
    console.log('  - Token length:', token[1].length);
    console.log('  - Refresh token length:', refreshToken[1].length);
    
    return loadedAuthState;
  } catch (error) {
    console.error('❌ Error loading auth data:', error);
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
    console.log('🗑️ Clearing auth data from storage...');
    
    await AsyncStorage.multiRemove([
      AUTH_KEYS.ACCESS_TOKEN,
      AUTH_KEYS.REFRESH_TOKEN,
      AUTH_KEYS.USER_DATA,
      AUTH_KEYS.AUTH_STATE,
      AUTH_KEYS.LEGACY_USER,
    ]);
    console.log('✅ Auth data cleared successfully');
  } catch (error) {
    console.error('❌ Error clearing auth data:', error);
    throw error;
  }
};

/**
 * Get stored access token
 */
export const getStoredAccessToken = async (): Promise<string | null> => {
  try {
    const token = await AsyncStorage.getItem(AUTH_KEYS.ACCESS_TOKEN);
    if (token) {
      console.log('🔑 Retrieved access token (length:', token.length, ')');
    } else {
      console.log('🔑 No access token found in storage');
    }
    return token;
  } catch (error) {
    console.error('❌ Error getting stored access token:', error);
    return null;
  }
};

/**
 * Get stored refresh token
 */
export const getStoredRefreshToken = async (): Promise<string | null> => {
  try {
    const token = await AsyncStorage.getItem(AUTH_KEYS.REFRESH_TOKEN);
    if (token) {
      console.log('🔄 Retrieved refresh token (length:', token.length, ')');
    } else {
      console.log('🔄 No refresh token found in storage');
    }
    return token;
  } catch (error) {
    console.error('❌ Error getting stored refresh token:', error);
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
    console.log('🔍 Authentication check:', isAuth ? 'Authenticated' : 'Not authenticated');
    return isAuth;
  } catch (error) {
    console.error('❌ Error checking authentication status:', error);
    return false;
  }
};

/**
 * Update stored user data
 */
export const updateStoredUserData = async (user: User): Promise<void> => {
  try {
    console.log('📝 Updating stored user data for user ID:', user.id);
    await AsyncStorage.setItem(AUTH_KEYS.USER_DATA, JSON.stringify(user));
    console.log('✅ User data updated successfully');
  } catch (error) {
    console.error('❌ Error updating user data:', error);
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
    console.log('🔄 Updating stored tokens...');
    console.log('  - New access token length:', token.length);
    console.log('  - New refresh token length:', refreshToken.length);
    
    await AsyncStorage.multiSet([
      [AUTH_KEYS.ACCESS_TOKEN, token],
      [AUTH_KEYS.REFRESH_TOKEN, refreshToken],
    ]);
    console.log('✅ Tokens updated successfully');
  } catch (error) {
    console.error('❌ Error updating tokens:', error);
    throw error;
  }
};
