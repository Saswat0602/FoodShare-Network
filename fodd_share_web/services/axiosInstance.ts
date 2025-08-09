import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '../config';
import { retryManager } from '@/lib/retry';
import { cacheManager, createApiCacheKey } from '@/lib/cache';

// Extend axios config to include cache options
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  cache?: boolean;
  cacheTTL?: number;
}

// API Configuration
const API_BASE_URL = API_CONFIG.BASE_URL;

// Create axios instance with interceptors
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Function to get token from Redux store
let getTokenFromStore: (() => string | null) | null = null;

export const setTokenGetter = (tokenGetter: () => string | null) => {
  getTokenFromStore = tokenGetter;
};

// Request interceptor to add auth token and handle caching
axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      // Get token from Redux store
      if (getTokenFromStore) {
        const token = getTokenFromStore();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }

      // Handle caching for GET requests
      const extendedConfig = config as ExtendedAxiosRequestConfig;
      if (config.method === 'get' && extendedConfig.cache !== false) {
        const cacheKey = createApiCacheKey(config.url!, config.params);
        const cachedData = cacheManager.get(cacheKey);
        
        if (cachedData) {
          // Return cached data immediately
          return Promise.reject({
            __cached: true,
            data: cachedData,
            config
          });
        }
      }
    } catch (error) {
      console.error('Error in request interceptor:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor with caching and retry
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Cache successful GET responses
    if (response.config.method === 'get' && (response.config as ExtendedAxiosRequestConfig).cache !== false) {
      const cacheKey = createApiCacheKey(response.config.url!, response.config.params);
      const extendedConfig = response.config as ExtendedAxiosRequestConfig;
      cacheManager.set(cacheKey, response.data, extendedConfig.cacheTTL || 5 * 60 * 1000); // 5 minutes default
    }
    
    return response;
  },
  async (error) => {
    // Handle cached responses
    if (error.__cached) {
      return Promise.resolve({
        data: error.data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: error.config,
        request: {}
      });
    }

    // Retry logic for network errors and 5xx responses
    if (error.config && !error.config.__isRetryRequest) {
      const retryResult = await retryManager.execute(
        () => axiosInstance.request(error.config),
        {
          maxAttempts: 3,
          baseDelay: 1000,
          retryCondition: (retryError) => {
            // Retry on network errors, 5xx server errors, and rate limiting
            if (retryError?.response?.status) {
              const status = retryError.response.status;
              return status >= 500 || status === 429 || status === 408;
            }
            // Retry on network errors (no response)
            return !retryError?.response;
          },
          onRetry: (attempt, retryError) => {
            console.log(`Retrying request (attempt ${attempt}):`, retryError.message);
          },
          onMaxAttemptsReached: (finalError) => {
            console.error('Max retry attempts reached:', finalError.message);
          }
        }
      );

      if (retryResult.success) {
        return retryResult.data;
      }
    }

    // Handle 401 errors - redirect to login
    if (error.response?.status === 401) {
      // Clear storage and redirect to login
      localStorage.removeItem('refreshToken');
      // You can dispatch a logout action here if using Redux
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
    FETCH_USER: '/auth/fetch-user',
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
    UNFOLLOW: (id: string) => `/users/unfollow/${id}`,
    BLOCK: (id: string) => `/users/block/${id}`,
    UNBLOCK: (id: string) => `/users/unblock/${id}`,
    REPORT: (id: string) => `/users/report/${id}`,
  },
  // Donations
  DONATIONS: {
    LIST: '/donations',
    CREATE: '/donations',
    DETAILS: (id: string) => `/donations/${id}`,
    UPDATE: (id: string) => `/donations/${id}`,
    DELETE: (id: string) => `/donations/${id}`,
    MY_DONATIONS: '/donations/my-donations',
    NEARBY: '/donations/nearby',
    SEARCH: '/donations/search',
    CATEGORIES: '/donations/categories',
    UPLOAD_IMAGE: (id: string) => `/donations/${id}/images`,
    CLAIM: (id: string) => `/donations/${id}/claim`,
    UNCLAIM: (id: string) => `/donations/${id}/unclaim`,
    COMPLETE: (id: string) => `/donations/${id}/complete`,
    CANCEL: (id: string) => `/donations/${id}/cancel`,
    RATE: (id: string) => `/donations/${id}/rate`,
  },
  // Claims
  CLAIMS: {
    LIST: '/claims',
    CREATE: '/claims',
    DETAILS: (id: string) => `/claims/${id}`,
    UPDATE: (id: string) => `/claims/${id}`,
    DELETE: (id: string) => `/claims/${id}`,
    MY_CLAIMS: '/claims/my-claims',
    ACCEPT: (id: string) => `/claims/${id}/accept`,
    REJECT: (id: string) => `/claims/${id}/reject`,
    COMPLETE: (id: string) => `/claims/${id}/complete`,
    CANCEL: (id: string) => `/claims/${id}/cancel`,
  },
  // Pickups
  PICKUPS: {
    LIST: '/pickups',
    CREATE: '/pickups',
    DETAILS: (id: string) => `/pickups/${id}`,
    UPDATE: (id: string) => `/pickups/${id}`,
    DELETE: (id: string) => `/pickups/${id}`,
    MY_PICKUPS: '/pickups/my-pickups',
    SCHEDULE: (id: string) => `/pickups/${id}/schedule`,
    CONFIRM: (id: string) => `/pickups/${id}/confirm`,
    COMPLETE: (id: string) => `/pickups/${id}/complete`,
    CANCEL: (id: string) => `/pickups/${id}/cancel`,
  },
  // Ratings
  RATINGS: {
    LIST: '/ratings',
    CREATE: '/ratings',
    DETAILS: (id: string) => `/ratings/${id}`,
    UPDATE: (id: string) => `/ratings/${id}`,
    DELETE: (id: string) => `/ratings/${id}`,
    MY_RATINGS: '/ratings/my-ratings',
    USER_RATINGS: (userId: string) => `/ratings/user/${userId}`,
  },
  // Notifications
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/mark-all-read',
    DELETE: (id: string) => `/notifications/${id}`,
    SETTINGS: '/notifications/settings',
    SUBSCRIBE: '/notifications/subscribe',
    UNSUBSCRIBE: '/notifications/unsubscribe',
  },
  // Analytics
  ANALYTICS: {
    DASHBOARD: '/analytics/dashboard',
    OVERVIEW: '/analytics/overview',
    USERS: '/analytics/users',
    DONATIONS: '/analytics/donations',
    CLAIMS: '/analytics/claims',
    RATINGS: '/analytics/ratings',
    GEOGRAPHIC: '/analytics/geographic',
    PERFORMANCE: '/analytics/performance',
    PERSONAL: '/analytics/personal',
    PERSONAL_IMPACT: '/analytics/personal/impact',
    PERSONAL_TRENDS: '/analytics/personal/trends',
    PERSONAL_ACHIEVEMENTS: '/analytics/personal/achievements',
    PERSONAL_STATS: '/analytics/personal/stats',
    ACTIVITY_HISTORY: '/analytics/personal/activity-history',
    MONTHLY_REPORTS: '/analytics/personal/monthly-reports',
    COMMUNITY: '/analytics/community',
    COMMUNITY_OVERVIEW: '/analytics/community/overview',
    COMMUNITY_TRENDS: '/analytics/community/trends',
    TOP_CONTRIBUTORS: '/analytics/community/top-contributors',
    COMMUNITY_EVENTS: '/analytics/community/events',
    REPORTS: '/analytics/reports',
    REPORT_HISTORY: '/analytics/reports/history',
    DOWNLOAD_REPORT: '/analytics/reports/download',
    REAL_TIME: '/analytics/realtime',
    LIVE_ACTIVITY: '/analytics/realtime/activity',
    SETTINGS: '/analytics/settings',
    EXPORT: '/analytics/export',
  },
  // Search
  SEARCH: {
    GLOBAL: '/search',
    DONATIONS: '/search/donations',
    USERS: '/search/users',
    ORGANIZATIONS: '/search/organizations',
    SUGGESTIONS: '/search/suggestions',
    CLAIMS: '/search/claims',
    POPULAR: '/search/popular',
    SAVE: '/search/saved',
    SAVED: '/search/saved',
    ANALYTICS: '/search/analytics',
  },
  // Social
  SOCIAL: {
    FEED: '/social/feed',
    POSTS: '/social/posts',
    CREATE_POST: '/social/posts',
    POST_DETAILS: (id: string) => `/social/posts/${id}`,
    LIKE: (id: string) => `/social/posts/${id}/like`,
    UNLIKE: (id: string) => `/social/posts/${id}/unlike`,
    COMMENT: (id: string) => `/social/posts/${id}/comments`,
    SHARE: (id: string) => `/social/posts/${id}/share`,
  },
  // Expanded Users-social endpoints used by socialService
  USERS: {
    PROFILE: '/users/profile',
    UPDATE_PROFILE: '/users/profile',
    ANALYTICS: '/users/analytics',
    DONATIONS: '/users/donations',
    CLAIMS: '/users/claims',
    PUBLIC_PROFILE: '/users/profile',
    ADD_ADDRESS: '/users/addresses',
    UPLOAD_AVATAR: '/users/avatar',
    FOLLOW: (id: string) => `/users/follow/${id}`,
    FOLLOWERS: '/users/followers',
    FOLLOWING: '/users/following',
    UNFOLLOW: (id: string) => `/users/unfollow/${id}`,
    BLOCK: (id: string) => `/users/block/${id}`,
    UNBLOCK: (id: string) => `/users/unblock/${id}`,
    REPORT: (id: string) => `/users/report/${id}`,
    SOCIAL_FEED: '/users/social/feed',
    SOCIAL_RECOMMENDATIONS: '/users/social/recommendations',
    SOCIAL_NOTIFICATIONS: '/users/social/notifications',
    SOCIAL_SETTINGS: '/users/social/settings',
    SOCIAL_STATS: '/users/social/stats',
    SOCIAL_LEADERBOARD: '/users/social/leaderboard',
    SOCIAL_CHALLENGES: '/users/social/challenges',
    SOCIAL_GROUPS: '/users/social/groups',
    SOCIAL_EVENTS: '/users/social/events',
    SHARE_ACTIVITY: '/users/social/share',
    MUTUAL_FOLLOWERS: '/users/mutual-followers',
  },
  // Schedule
  SCHEDULE: {
    LIST: '/schedule',
    CREATE: '/schedule',
    DETAILS: (id: string) => `/schedule/${id}`,
    UPDATE: (id: string) => `/schedule/${id}`,
    DELETE: (id: string) => `/schedule/${id}`,
    MY_SCHEDULE: '/schedule/my-schedule',
    AVAILABILITY: '/schedule/availability',
  },
  // Matching
  MATCHING: {
    SMART_MATCH: '/matching/smart-match',
    SMART_MATCHES: '/matching/smart-matches',
    PREFERENCES: '/matching/preferences',
    SUGGESTIONS: '/matching/suggestions',
    ACCEPT: (id: string) => `/matching/${id}/accept`,
    REJECT: (id: string) => `/matching/${id}/reject`,
    SEARCH: '/matching/search',
    INSIGHTS: '/matching/insights',
    STATS: '/matching/stats',
    HISTORY: '/matching/history',
    AVAILABILITY_ALERTS: '/matching/availability-alerts',
    RESET_PREFERENCES: '/matching/preferences/reset',
    SETTINGS: '/matching/settings',
    GENERATE_REPORT: '/matching/reports',
    REPORTS: '/matching/reports',
    DOWNLOAD_REPORT: '/matching/reports/download',
    LIVE_MATCHES: '/matching/live',
    LIKE_MATCH: '/matching/like',
    SAVE_MATCH: '/matching/save',
    SAVED_MATCHES: '/matching/saved',
    FEEDBACK: '/matching/feedback',
    IMPROVE: '/matching/improve',
  },
  // Uploads
  UPLOADS: {
    IMAGE: '/uploads/image',
    DOCUMENT: '/uploads/document',
    AVATAR: '/uploads/avatar',
  },
  // Reports
  REPORTS: {
    CREATE: '/reports',
    LIST: '/reports',
    DETAILS: (id: string) => `/reports/${id}`,
    RESOLVE: (id: string) => `/reports/${id}/resolve`,
  },
  // Admin - Complete endpoints
  ADMIN: {
    // Dashboard & Analytics
    DASHBOARD: '/admin/dashboard',
    DASHBOARD_ADVANCED: '/admin/dashboard/advanced',
    STATS_OVERVIEW: '/admin/stats/overview',
    ANALYTICS: '/admin/analytics',
    ANALYTICS_USERS: '/admin/analytics/users',
    ANALYTICS_DONATIONS: '/admin/analytics/donations',
    ANALYTICS_GEOGRAPHIC: '/admin/analytics/geographic',
    
    // User Management
    USERS: '/admin/users',
    USER_DETAILS: (id: string) => `/admin/users/${id}`,
    USER_STATUS: (id: string) => `/admin/users/${id}/status`,
    USER_SOFT_DELETE: (id: string) => `/admin/users/${id}/soft`,
    USER_RECOVER: (id: string) => `/admin/users/${id}/recover`,
    USER_HARD_DELETE: (id: string) => `/admin/users/${id}`,
    USERS_DELETED: '/admin/users/deleted',
    BULK_ACTION: '/admin/bulk-action',
    
    // Content Management
    DONATIONS: '/admin/donations',
    DONATION_DELETE: (id: string) => `/admin/donations/${id}`,
    CLAIMS: '/admin/claims',
    CLAIM_DELETE: (id: string) => `/admin/claims/${id}`,
    RATINGS: '/admin/ratings',
    RATING_DELETE: (id: string) => `/admin/ratings/${id}`,
    RATING_FLAG: (id: string) => `/admin/ratings/${id}/flag`,
    
    // Reports Management
    REPORTS: '/admin/reports',
    REPORT_STATUS: (id: string) => `/admin/reports/${id}/status`,
    
    // Notifications
    NOTIFICATIONS_BROADCAST: '/admin/notifications/broadcast',
    
    // System
    SYSTEM_STATS: '/admin/system/stats',
    SETTINGS: '/admin/settings',
    SETTING_UPDATE: (key: string) => `/admin/settings/${key}`,
    HEALTH: '/admin/health',
    MODERATION: '/admin/moderation',
    
    // Trends
    TRENDS_USERS: '/admin/trends/users',
    TRENDS_DONATIONS: '/admin/trends/donations',
    
    // Specific Analytics  
    ANALYTICS_CLAIMS: '/admin/analytics/claims',
    ANALYTICS_REPORTS: '/admin/analytics/reports',
    ANALYTICS_RATINGS: '/admin/analytics/ratings',
    
    // Export
    EXPORT_USERS: '/admin/export/users',
    EXPORT_DONATIONS: '/admin/export/donations',
    EXPORT_CLAIMS: '/admin/export/claims',
    EXPORT_REPORTS: '/admin/export/reports',
    EXPORT_RATINGS: '/admin/export/ratings',
    EXPORT_ANALYTICS: '/admin/export/analytics',
  },
};

// Enhanced axios instance with retry and cache methods
export const enhancedAxios = {
  ...axiosInstance,
  
  // GET with caching
  getCached: async (url: string, config?: ExtendedAxiosRequestConfig) => {
    const cacheKey = createApiCacheKey(url, config?.params);
    return cacheManager.getOrSet(
      cacheKey,
      () => axiosInstance.get(url, config).then(res => res.data),
      config?.cacheTTL || 5 * 60 * 1000 // 5 minutes default
    );
  },

  // POST with retry
  postWithRetry: async (url: string, data?: any, config?: ExtendedAxiosRequestConfig) => {
    const retryResult = await retryManager.execute(
      () => axiosInstance.post(url, data, config),
      {
        maxAttempts: 2,
        baseDelay: 1000,
        retryCondition: (error) => {
          // Only retry on server errors, not client errors
          return error?.response?.status >= 500;
        }
      }
    );

    if (retryResult.success) {
      return retryResult.data;
    }
    throw retryResult.error;
  },

  // Invalidate cache by pattern
  invalidateCache: (pattern: string | RegExp) => {
    return cacheManager.invalidatePattern(pattern);
  },

  // Clear all cache
  clearCache: () => {
    return cacheManager.clear();
  }
};

export default axiosInstance; 