/**
 * Error handling utilities to replace multiple if-else statements
 * Following best practices with object-based mapping and strategy pattern
 */

import { mapErrorType } from './statusMappers';

// ===== ERROR HANDLING STRATEGIES =====
export const ERROR_HANDLING_STRATEGIES = {
  NETWORK_ERROR: {
    shouldRetry: true,
    maxRetries: 3,
    retryDelay: 1000,
    userMessage: 'Network connection error. Please check your internet connection.',
    action: 'retry'
  },
  AUTH_ERROR: {
    shouldRetry: false,
    maxRetries: 0,
    retryDelay: 0,
    userMessage: 'Authentication failed. Please log in again.',
    action: 'redirect_to_login'
  },
  VALIDATION_ERROR: {
    shouldRetry: false,
    maxRetries: 0,
    retryDelay: 0,
    userMessage: 'Invalid input data. Please check your information.',
    action: 'show_validation_errors'
  },
  SERVER_ERROR: {
    shouldRetry: true,
    maxRetries: 2,
    retryDelay: 2000,
    userMessage: 'Server error occurred. Please try again later.',
    action: 'retry'
  },
  NOT_FOUND: {
    shouldRetry: false,
    maxRetries: 0,
    retryDelay: 0,
    userMessage: 'Resource not found.',
    action: 'show_not_found'
  },
  PERMISSION_DENIED: {
    shouldRetry: false,
    maxRetries: 0,
    retryDelay: 0,
    userMessage: 'You do not have permission to perform this action.',
    action: 'show_permission_error'
  },
} as const;

// ===== ERROR RESPONSE MAPPING =====
export const ERROR_RESPONSE_MAP = {
  400: 'VALIDATION_ERROR',
  401: 'AUTH_ERROR',
  403: 'PERMISSION_DENIED',
  404: 'NOT_FOUND',
  408: 'NETWORK_ERROR',
  429: 'SERVER_ERROR',
  500: 'SERVER_ERROR',
  502: 'SERVER_ERROR',
  503: 'SERVER_ERROR',
  504: 'NETWORK_ERROR',
} as const;

// ===== ERROR TYPES =====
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

// ===== ERROR HANDLER FUNCTIONS =====
export const getErrorStrategy = (error: ApiError) => {
  const errorType = mapErrorType(error);
  
  // Map error type to strategy key
  const strategyMap: Record<string, keyof typeof ERROR_HANDLING_STRATEGIES> = {
    'Network connection error': 'NETWORK_ERROR',
    'Authentication failed': 'AUTH_ERROR',
    'Invalid input data': 'VALIDATION_ERROR',
    'Server error': 'SERVER_ERROR',
    'Resource not found': 'NOT_FOUND',
    'Permission denied': 'PERMISSION_DENIED'
  };
  
  const strategyKey = strategyMap[errorType.message] || 'SERVER_ERROR';
  return ERROR_HANDLING_STRATEGIES[strategyKey];
};

export const shouldRetryRequest = (error: ApiError, retryCount: number = 0): boolean => {
  const strategy = getErrorStrategy(error);
  return strategy.shouldRetry && retryCount < strategy.maxRetries;
};

export const getRetryDelay = (error: ApiError, retryCount: number = 0): number => {
  const strategy = getErrorStrategy(error);
  return strategy.retryDelay * Math.pow(2, retryCount); // Exponential backoff
};

export const getUserFriendlyMessage = (error: ApiError): string => {
  const strategy = getErrorStrategy(error);
  return strategy.userMessage;
};

export const getErrorAction = (error: ApiError): string => {
  const strategy = getErrorStrategy(error);
  return strategy.action;
};

// ===== ERROR LOGGING =====
export const logError = (error: ApiError, context?: string) => {
  const errorType = mapErrorType(error);
  const strategy = getErrorStrategy(error);
  
  console.error(`[${context || 'API'}] Error:`, {
    type: errorType,
    message: error.message,
    status: error.response?.status,
    url: error.config?.url,
    method: error.config?.method,
    strategy: strategy.action,
    timestamp: new Date().toISOString()
  });
};

// ===== ERROR RECOVERY ACTIONS =====
export const ERROR_RECOVERY_ACTIONS = {
  retry: (retryFn: () => Promise<unknown>, delay: number) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(retryFn());
      }, delay);
    });
  },
  
  redirect_to_login: () => {
    // Clear auth tokens and redirect to login
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    window.location.href = '/auth/login';
  },
  
  show_validation_errors: (errors: Record<string, string[]>) => {
    // Return validation errors for form display
    return errors;
  },
  
  show_not_found: () => {
    // Navigate to 404 page or show not found message
    return { message: 'Resource not found', code: 'NOT_FOUND' };
  },
  
  show_permission_error: () => {
    // Show permission denied message
    return { message: 'Permission denied', code: 'PERMISSION_DENIED' };
  }
} as const;

// ===== REQUEST INTERCEPTOR HELPERS =====
export const isAuthEndpoint = (url: string): boolean => {
  return url.startsWith('/auth/');
};

export const isRetryableRequest = (config: { method?: string }): boolean => {
  return config.method === 'get' || config.method === 'post';
};

export const shouldSkipAuth = (url: string): boolean => {
  const skipAuthEndpoints = ['/auth/login', '/auth/register', '/auth/forgot-password'];
  return skipAuthEndpoints.some(endpoint => url.includes(endpoint));
};

// ===== RESPONSE INTERCEPTOR HELPERS =====
export const isTokenRefreshError = (error: ApiError): boolean => {
  return (error.response?.status === 401) && 
         (error.config?.url?.includes('/auth/refresh') ?? false);
};

export const isNetworkError = (error: ApiError): boolean => {
  return !error.response && error.code === 'NETWORK_ERROR';
};

export const isServerError = (error: ApiError): boolean => {
  return (error.response?.status ?? 0) >= 500;
};

export const isClientError = (error: ApiError): boolean => {
  const status = error.response?.status ?? 0;
  return status >= 400 && status < 500;
};

// ===== CACHE HELPERS =====
export const shouldCacheResponse = (config: { method?: string; cache?: boolean }, response: { status: number }): boolean => {
  return config.method === 'get' && 
         response.status === 200 && 
         config.cache !== false;
};

export const getCacheKey = (url: string, params?: Record<string, unknown>): string => {
  const paramString = params ? JSON.stringify(params) : '';
  return `${url}${paramString}`;
};

export const isCacheExpired = (cachedData: { timestamp?: number }, ttl: number): boolean => {
  if (!cachedData || !cachedData.timestamp) return true;
  return Date.now() - cachedData.timestamp > ttl;
};
