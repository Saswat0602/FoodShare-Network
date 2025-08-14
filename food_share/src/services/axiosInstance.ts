import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '../config';
import { ApiValidator } from '../utils/apiValidator';
import { getStoredAccessToken, getStoredRefreshToken, updateStoredTokens, clearAuthData } from '../utils/authPersistence';

// Debug flag - set to false to disable debug logging
const DEBUG_MODE = false;

// API Configuration
const API_BASE_URL = API_CONFIG.BASE_URL;

if (DEBUG_MODE) {
  console.log('🚀 AxiosInstance Debug:');
  console.log('  - API_BASE_URL:', API_BASE_URL);
  console.log('  - API_CONFIG:', API_CONFIG);
}

// Create axios instance with interceptors
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

if (DEBUG_MODE) {
  console.log('🚀 Axios instance created with config:', {
    baseURL: API_BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
  });
}

// Request interceptor to add auth token
axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (DEBUG_MODE) {
      console.log('📤 Request Interceptor:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        baseURL: config.baseURL,
        fullURL: `${config.baseURL}${config.url}`,
        headers: config.headers,
        data: config.data,
      });
    }

    try {
      const token = await getStoredAccessToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
        if (DEBUG_MODE) {
          console.log('🔑 Token added to request:', token.substring(0, 20) + '...');
        }
      } else {
        if (DEBUG_MODE) {
          console.log('🔑 No token found or no headers');
        }
      }
    } catch (error) {
      console.error('❌ Error getting token:', error);
    }
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh and validate responses
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    if (DEBUG_MODE) {
      console.log('📥 Response Interceptor Success:', {
        status: response.status,
        statusText: response.statusText,
        url: response.config.url,
        method: response.config.method?.toUpperCase(),
        data: response.data,
        headers: response.headers,
      });
    }

    // Validate API response format
    try {
      if (response.data) {
        ApiValidator.validateResponse(response.data);
      }
    } catch (validationError) {
      console.warn('⚠️ API Response validation failed:', validationError);
      // Don't block the request, just log the warning
    }
    return response;
  },
  async (error) => {
    console.error('❌ Response Interceptor Error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      data: error.response?.data,
      message: error.message,
      code: error.code,
      config: {
        baseURL: error.config?.baseURL,
        timeout: error.config?.timeout,
        headers: error.config?.headers,
      },
    });

    const originalRequest = error.config;

    // Handle 401 errors and token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (DEBUG_MODE) {
        console.log('🔄 Attempting token refresh...');
      }
      originalRequest._retry = true;

      try {
        const refreshToken = await getStoredRefreshToken();
        if (refreshToken) {
          if (DEBUG_MODE) {
            console.log('🔄 Refresh token found, attempting refresh...');
          }
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data;
          
          // Update stored tokens using persistence utility
          await updateStoredTokens(accessToken, newRefreshToken);

          if (DEBUG_MODE) {
            console.log('✅ Token refresh successful');
          }

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return axiosInstance(originalRequest);
        } else {
          if (DEBUG_MODE) {
            console.log('❌ No refresh token found');
          }
        }
      } catch (refreshError) {
        console.error('❌ Token refresh failed:', refreshError);
        // Refresh failed, clear auth data
        await clearAuthData();
        // You can dispatch a logout action here if using Redux
      }
    }

    return Promise.reject(error);
  }
);

// API endpoints
export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    GOOGLE_LOGIN: '/auth/google',
    GOOGLE_LINK: '/auth/google/link',
    GOOGLE_UNLINK: '/auth/google/unlink',
    FETCH_USER: '/auth/fetch-user',
    PROFILE: '/auth/profile',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_OTP: '/auth/verify-otp',
  },
  // Users
  USERS: {
    PROFILE: '/users/profile',
    UPDATE_PROFILE: '/users/profile',
    ANALYTICS: '/users/analytics',
    DONATIONS: '/users/donations',
    CLAIMS: '/users/claims',
    PUBLIC_PROFILE: (userId: string) => `/users/profile/${userId}/public`,
    GET_ADDRESSES: '/users/addresses',
    ADD_ADDRESS: '/users/addresses',
    UPDATE_ADDRESS: (addressId: string) => `/users/addresses/${addressId}`,
    DELETE_ADDRESS: (addressId: string) => `/users/addresses/${addressId}`,
    AVAILABLE_ROLES: '/users/roles/available',
    CHANGE_ROLE: '/users/roles/change',
    ACHIEVEMENTS: '/users/achievements',
    BADGES: '/users/badges',
    STREAKS: '/users/streaks',
    FOLLOWERS: '/users/followers',
    FOLLOWING: '/users/following',
    FOLLOW: (userId: string) => `/users/follow/${userId}`,
    UNFOLLOW: (userId: string) => `/users/follow/${userId}`,
    MUTUAL_FOLLOWERS: (userId: string) => `/users/mutual-followers/${userId}`,
    PREFERENCES: '/users/preferences',
    UPDATE_PREFERENCES: '/users/preferences',
    UPLOAD_AVATAR: '/users/avatar',
    DIETARY_PREFERENCES: '/users/dietary-preferences',
    UPDATE_DIETARY_PREFERENCES: '/users/dietary-preferences',
    IMPACT_STATS: '/users/impact-stats',
    ADD_IMPACT_STAT: '/users/impact-stats',
    // Social endpoints
    SOCIAL_FEED: '/users/social-feed',
    SOCIAL_RECOMMENDATIONS: '/users/social-recommendations',
    SOCIAL_NOTIFICATIONS: '/users/social-notifications',
    SOCIAL_SETTINGS: '/users/social-settings',
    SOCIAL_STATS: '/users/social-stats',
    SOCIAL_LEADERBOARD: '/users/social-leaderboard',
    SOCIAL_CHALLENGES: '/users/social-challenges',
    SOCIAL_GROUPS: '/users/social-groups',
    SOCIAL_EVENTS: '/users/social-events',
    SHARE_ACTIVITY: '/users/share-activity',
  },
  // Donations
  DONATIONS: {
    LIST: '/donations',
    CREATE: '/donations',
    DETAILS: (id: string) => `/donations/${id}`,
    UPDATE: (id: string) => `/donations/${id}`,
    DELETE: (id: string) => `/donations/${id}`,
    CLAIM: (id: string) => `/donations/${id}/claim`,
    MY_DONATIONS: '/donations/my-donations',
    NEARBY: '/donations/nearby',
    SMART_MATCHES: '/donations/smart-matches',
    TRENDS: '/donations/trends',
    UPLOAD_IMAGES: (id: string) => `/donations/${id}/images`,
  },
  // Claims
  CLAIMS: {
    LIST: '/claims',
    CREATE: '/claims',
    DETAILS: (id: string) => `/claims/${id}`,
    CONFIRM: (id: string) => `/claims/${id}/confirm`,
    CANCEL: (id: string) => `/claims/${id}/cancel`,
    COMPLETE: (id: string) => `/claims/${id}/complete`,
    TIMELINE: (id: string) => `/claims/${id}/timeline`,
    STATS: '/claims/stats',
    TRENDS: '/claims/trends',
  },
  // Pickups
  PICKUPS: {
    LIST: '/pickups',
    CREATE: '/pickups',
    DETAILS: (id: string) => `/pickups/${id}`,
    UPDATE: (id: string) => `/pickups/${id}`,
    ACCEPT: (id: string) => `/pickups/${id}/accept`,
    START: (id: string) => `/pickups/${id}/start`,
    COMPLETE: (id: string) => `/pickups/${id}/complete`,
    VERIFY: (id: string) => `/pickups/${id}/verify`,
    LOGS: (id: string) => `/pickups/${id}/logs`,
    LOCATIONS: (id: string) => `/pickups/${id}/locations`,
  },
  // Ratings
  RATINGS: {
    LIST: '/ratings',
    CREATE: '/ratings',
    DETAILS: (id: string) => `/ratings/${id}`,
    UPDATE: (id: string) => `/ratings/${id}`,
    DELETE: (id: string) => `/ratings/${id}`,
    STATS: '/ratings/stats',
    TOP_USERS: '/ratings/top-users',
    DONATION_RATINGS: (donationId: string) => `/ratings/donation/${donationId}`,
  },
  // Notifications
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/read-all',
    SETTINGS: '/notifications/settings',
    UPDATE_SETTINGS: '/notifications/settings',
    ADD_PUSH_TOKEN: '/notifications/push-token',
    REMOVE_PUSH_TOKEN: '/notifications/push-token/remove',
  },
  // Search
  SEARCH: {
    DONATIONS: '/search/donations',
    USERS: '/search/users',
    CLAIMS: '/search/claims',
    SUGGESTIONS: '/search/suggestions',
    POPULAR: '/search/popular',
    SAVE: '/search/save',
    SAVED: '/search/saved',
    DELETE_SAVED: (id: string) => `/search/saved/${id}`,
    ANALYTICS: '/search/analytics',
  },
  // Analytics
  ANALYTICS: {
    OVERVIEW: '/analytics/overview',
    USERS: '/analytics/users',
    DONATIONS: '/analytics/donations',
    CLAIMS: '/analytics/claims',
    RATINGS: '/analytics/ratings',
    GEOGRAPHIC: '/analytics/geographic',
    PERFORMANCE: '/analytics/performance',
    // Personal Analytics
    PERSONAL: '/analytics/personal',
    PERSONAL_IMPACT: '/analytics/personal/impact',
    PERSONAL_TRENDS: '/analytics/personal/trends',
    PERSONAL_ACHIEVEMENTS: '/analytics/personal/achievements',
  },
  // Gamification
  GAMIFICATION: {
    USER_ACHIEVEMENTS: (userId: string) => `/gamification/achievements/${userId}`,
    USER_BADGES: (userId: string) => `/gamification/badges/${userId}`,
    USER_STREAKS: (userId: string) => `/gamification/streaks/${userId}`,
    LEADERBOARD: '/gamification/leaderboard',
    UNLOCK_ACHIEVEMENT: '/gamification/unlock-achievement',
    AWARD_BADGE: '/gamification/award-badge',
  },
  // Matching
  MATCHING: {
    SMART_MATCHES: '/matching/smart-matches',
    PREFERENCES: '/matching/preferences',
    UPDATE_PREFERENCES: '/matching/preferences',
    PERSONALIZED_RECOMMENDATIONS: '/matching/personalized-recommendations',
    SEARCH: '/matching/search',
    INSIGHTS: '/matching/insights',
    STATS: '/matching/stats',
    HISTORY: '/matching/history',
    AVAILABILITY_ALERTS: '/matching/availability-alerts',
    RESET_PREFERENCES: '/matching/reset-preferences',
    SETTINGS: '/matching/settings',
    GENERATE_REPORT: '/matching/generate-report',
    REPORTS: '/matching/reports',
    DOWNLOAD_REPORT: '/matching/download-report',
    LIVE_MATCHES: '/matching/live-matches',
    LIKE_MATCH: '/matching/like-match',
    SAVE_MATCH: '/matching/save-match',
    SAVED_MATCHES: '/matching/saved-matches',
    FEEDBACK: '/matching/feedback',
    IMPROVE: '/matching/improve',
    SUGGESTIONS: '/matching/suggestions',
  },
  // Sustainability
  SUSTAINABILITY: {
    FOOD_WASTE_PREVENTED: '/sustainability/food-waste-prevented',
    CALCULATE_IMPACT: '/sustainability/calculate-impact',
  },
  // Verification
  VERIFICATION: {
    STATUS: '/verification/status',
    DOCUMENTS: '/verification/documents',
    HISTORY: '/verification/history',
  },
  // Uploads
  UPLOADS: {
    UPLOAD_FILE: '/uploads/file',
    UPLOAD_FILES: '/uploads/files',
    UPLOAD_IMAGE: '/uploads/image',
    UPLOAD_DOCUMENT: '/uploads/document',
    GET_FILES_BY_ENTITY: (entityType: string, entityId: string) => `/uploads/entity/${entityType}/${entityId}`,
    GET_FILE_BY_ID: (id: string) => `/uploads/file/${id}`,
    DELETE_FILE: (id: string) => `/uploads/file/${id}`,
    PRESIGNED_URL: (id: string) => `/uploads/file/${id}/presigned-url`,
    STATS: '/uploads/stats',
    CLEANUP: '/uploads/cleanup',
  },
};

if (DEBUG_MODE) {
  console.log('🚀 API Endpoints loaded:', Object.keys(API_ENDPOINTS));
}

export default axiosInstance; 