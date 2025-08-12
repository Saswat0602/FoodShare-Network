import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG } from '../config';
import { ApiValidator } from '../utils/apiValidator';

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
      const token = await AsyncStorage.getItem('accessToken');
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
        const refreshToken = await AsyncStorage.getItem('refreshToken');
        if (refreshToken) {
          if (DEBUG_MODE) {
            console.log('🔄 Refresh token found, attempting refresh...');
          }
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data;
          
          await AsyncStorage.setItem('accessToken', accessToken);
          await AsyncStorage.setItem('refreshToken', newRefreshToken);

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
        // Refresh failed, redirect to login
        await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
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
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_OTP: '/auth/verify-otp',
    GOOGLE_LOGIN: '/auth/google',
  },
  // Users
  USERS: {
    PROFILE: '/users/profile',
    UPDATE_PROFILE: '/users/profile',
    ANALYTICS: '/users/analytics',
    DONATIONS: '/users/donations',
    CLAIMS: '/users/claims',
    PUBLIC_PROFILE: '/users/profile',
    ADD_ADDRESS: '/users/addresses',
    UPLOAD_AVATAR: '/users/avatar',
    // Social endpoints
    FOLLOW: (id: string) => `/users/follow/${id}`,
    FOLLOWERS: '/users/followers',
    FOLLOWING: '/users/following',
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
    MUTUAL_FOLLOWERS: '/users/mutual-followers',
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
    COMPLETE: (id: string) => `/pickups/${id}/complete`,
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
    MARK_ALL_READ: '/notifications/mark-all-read',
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
    REPORTS: '/analytics/reports',
    // Personal Analytics
    PERSONAL: '/analytics/personal',
    PERSONAL_IMPACT: '/analytics/personal/impact',
    PERSONAL_TRENDS: '/analytics/personal/trends',
    PERSONAL_ACHIEVEMENTS: '/analytics/personal/achievements',
    PERSONAL_STATS: '/analytics/personal/stats',
    ACTIVITY_HISTORY: '/analytics/personal/activity-history',
    MONTHLY_REPORTS: '/analytics/personal/monthly-reports',
    // Community Analytics
    COMMUNITY: '/analytics/community',
    COMMUNITY_OVERVIEW: '/analytics/community/overview',
    COMMUNITY_TRENDS: '/analytics/community/trends',
    TOP_CONTRIBUTORS: '/analytics/community/top-contributors',
    COMMUNITY_EVENTS: '/analytics/community/events',
    // Reports
    REPORT_HISTORY: '/analytics/reports/history',
    DOWNLOAD_REPORT: '/analytics/reports/download',
    // Real-time
    REAL_TIME: '/analytics/real-time',
    LIVE_ACTIVITY: '/analytics/live-activity',
    // Settings
    SETTINGS: '/analytics/settings',
    // Export
    EXPORT: '/analytics/export',
  },
  // Matching
  MATCHING: {
    SMART_MATCHES: '/matching/smart-matches',
    PERSONALIZED_RECOMMENDATIONS: '/matching/personalized-recommendations',
    SEARCH: '/matching/search',
    INSIGHTS: '/matching/insights',
    STATS: '/matching/stats',
    HISTORY: '/matching/history',
    // Availability Alerts
    AVAILABILITY_ALERTS: '/matching/availability-alerts',
    // Preferences
    PREFERENCES: '/matching/preferences',
    RESET_PREFERENCES: '/matching/preferences/reset',
    // Settings
    SETTINGS: '/matching/settings',
    // Reports
    GENERATE_REPORT: '/matching/reports/generate',
    REPORTS: '/matching/reports',
    DOWNLOAD_REPORT: '/matching/reports/download',
    // Real-time
    LIVE_MATCHES: '/matching/live-matches',
    // Actions
    LIKE_MATCH: '/matching/like',
    SAVE_MATCH: '/matching/save',
    SAVED_MATCHES: '/matching/saved-matches',
    // Feedback
    FEEDBACK: '/matching/feedback',
    // Learning
    IMPROVE: '/matching/improve',
    SUGGESTIONS: '/matching/suggestions',
  },
};

if (DEBUG_MODE) {
  console.log('🚀 API Endpoints loaded:', Object.keys(API_ENDPOINTS));
}

export default axiosInstance; 