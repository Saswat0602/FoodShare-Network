import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '../config';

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

// Request interceptor to add auth token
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
    } catch (error) {
      console.error('Error in request interceptor:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - simplified for now
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error) => {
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
    DONATIONS: '/analytics/donations',
    CLAIMS: '/analytics/claims',
    IMPACT: '/analytics/impact',
    TRENDS: '/analytics/trends',
    EXPORT: '/analytics/export',
  },
  // Search
  SEARCH: {
    GLOBAL: '/search',
    DONATIONS: '/search/donations',
    USERS: '/search/users',
    ORGANIZATIONS: '/search/organizations',
    SUGGESTIONS: '/search/suggestions',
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
    PREFERENCES: '/matching/preferences',
    SUGGESTIONS: '/matching/suggestions',
    ACCEPT: (id: string) => `/matching/${id}/accept`,
    REJECT: (id: string) => `/matching/${id}/reject`,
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
  // Admin
  ADMIN: {
    USERS: '/admin/users',
    DONATIONS: '/admin/donations',
    CLAIMS: '/admin/claims',
    REPORTS: '/admin/reports',
    ANALYTICS: '/admin/analytics',
    SETTINGS: '/admin/settings',
  },
};

export default axiosInstance; 