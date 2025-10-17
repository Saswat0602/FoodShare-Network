import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '../config';
import { retryManager } from '../lib/retry';
import { cacheManager, createApiCacheKey } from '../lib/cache';
import { API_ENDPOINTS } from '../config/endpoints';
import { 
  isAuthEndpoint, 
  shouldSkipAuth, 
  isRetryableRequest,
  isTokenRefreshError,
  isNetworkError,
  isServerError,
  isClientError,
  shouldRetryRequest,
  getRetryDelay,
  getUserFriendlyMessage,
  getErrorAction,
  logError,
  ERROR_RECOVERY_ACTIONS
} from '../lib/errorHandlers';

// Define ApiError type locally since it's not exported from errorHandlers
interface ApiError {
  response?: {
    status: number;
    data?: {
      message?: string;
      error?: string;
    };
  };
  config?: {
    url?: string;
    method?: string;
  };
  code?: string;
  name?: string;
  message?: string;
}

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
      // Do NOT attach Authorization for auth endpoints
      const shouldSkipAuthForEndpoint = isAuthEndpoint(config.url || '');

      // Get token from Redux store
      if (!shouldSkipAuthForEndpoint && getTokenFromStore) {
        const token = getTokenFromStore();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }

      // TEMPORARILY DISABLED CACHING - Prevent potential issues
      // Handle caching for GET requests
      // const extendedConfig = config as ExtendedAxiosRequestConfig;
      // if (config.method === 'get' && extendedConfig.cache !== false) {
      //   const cacheKey = createApiCacheKey(config.url!, config.params);
      //   const cachedData = cacheManager.get(cacheKey);
      //   
      //   if (cachedData) {
      //     // Return cached data immediately
      //     return Promise.reject({
      //       __cached: true,
      //       data: cachedData,
      //       config
      //     });
      //   }
      // }
    } catch (error) {
      logError(error as ApiError, 'Request Interceptor');
    }
    return config;
  },
  (error) => {
    logError(error, 'Request Interceptor Error');
    return Promise.reject(error);
  }
);

// ===== Single-flight token refresh with queued requests =====
let isRefreshing = false;
let failedQueue: Array<{ resolve: (value: unknown) => void; reject: (reason?: any) => void } & { config: any }> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      if (token) {
        prom.config.headers.Authorization = `Bearer ${token}`;
      }
      prom.resolve(axiosInstance(prom.config));
    }
  });
  failedQueue = [];
}

// Response interceptor with automatic token refresh
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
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
      });
    }

    const originalRequest = error.config || {};

    // Handle token refresh for 401 errors - but NOT for auth endpoints
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Skip token refresh for auth endpoints (login, register, etc.)
      const isAuthEndpointUrl = isAuthEndpoint(originalRequest.url || '');
      
      if (isAuthEndpointUrl) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject, config: originalRequest });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Get refresh token from localStorage
        const refreshToken = localStorage.getItem('refreshToken');
        
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post(`${API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data;

        // Store new tokens
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefreshToken);

        // Update authorization header
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        processQueue(null, accessToken);

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        
        // Use error recovery action for auth errors
        const action = getErrorAction(refreshError as ApiError);
        if (action === 'redirect_to_login') {
          ERROR_RECOVERY_ACTIONS.redirect_to_login();
        }
        
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Log error for debugging
    logError(error, 'Response Interceptor');
    
    return Promise.reject(error);
  }
);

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
  postWithRetry: async (url: string, data?: unknown, config?: ExtendedAxiosRequestConfig) => {
    const retryResult = await retryManager.execute(
      () => axiosInstance.post(url, data, config),
      {
        maxAttempts: 2,
        baseDelay: 1000,
        retryCondition: (error: unknown) => {
          // Only retry on server errors, not client errors
          if (error && typeof error === 'object' && 'response' in error) {
            const response = (error as { response?: { status?: number } }).response;
            return response?.status ? response.status >= 500 : false;
          }
          return false;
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

// Re-export API endpoints from config
export { API_ENDPOINTS };

export { axiosInstance };
export default axiosInstance;
