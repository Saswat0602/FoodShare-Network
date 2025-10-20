import { logger } from './logger';

// ===== ERROR HANDLING UTILITIES =====

// Error type definitions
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

// Error type mapping
export const ERROR_TYPE_MAP = {
  NETWORK_ERROR: { 
    message: 'Network connection error', 
    color: '#F44336', 
    icon: 'wifi-off',
    retryable: true 
  },
  AUTH_ERROR: { 
    message: 'Authentication failed', 
    color: '#FF9800', 
    icon: 'lock-alert',
    retryable: false 
  },
  VALIDATION_ERROR: { 
    message: 'Invalid input data', 
    color: '#FF5722', 
    icon: 'alert-circle',
    retryable: false 
  },
  SERVER_ERROR: { 
    message: 'Server error', 
    color: '#F44336', 
    icon: 'server',
    retryable: true 
  },
  NOT_FOUND: { 
    message: 'Resource not found', 
    color: '#9E9E9E', 
    icon: 'file-question',
    retryable: false 
  },
  PERMISSION_DENIED: { 
    message: 'Permission denied', 
    color: '#FF9800', 
    icon: 'shield-alert',
    retryable: false 
  }
} as const;

// Error handling strategies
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
  }
} as const;

// Error mapping function
export const mapErrorType = (error: { response?: { status: number }; code?: string; name?: string }) => {
  if (error.response?.status === 401) return ERROR_TYPE_MAP.AUTH_ERROR;
  if (error.response?.status === 403) return ERROR_TYPE_MAP.PERMISSION_DENIED;
  if (error.response?.status === 404) return ERROR_TYPE_MAP.NOT_FOUND;
  if ((error.response?.status ?? 0) >= 500) return ERROR_TYPE_MAP.SERVER_ERROR;
  if (error.code === 'NETWORK_ERROR') return ERROR_TYPE_MAP.NETWORK_ERROR;
  if (error.name === 'ValidationError') return ERROR_TYPE_MAP.VALIDATION_ERROR;
  
  return ERROR_TYPE_MAP.SERVER_ERROR;
};

// Error handler functions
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

export const logError = (error: ApiError, context?: string) => {
  const strategy = getErrorStrategy(error);
  
  logger.error('API Error:', {
    message: error.message,
    status: error.response?.status,
    url: error.config?.url,
    method: error.config?.method,
    strategy: strategy.action,
    context,
    timestamp: new Date().toISOString()
  });
};

// Error recovery actions
export const ERROR_RECOVERY_ACTIONS = {
  retry: (retryFn: () => Promise<unknown>, delay: number) => {
    setTimeout(() => {
      retryFn();
    }, delay);
  },
  show_validation_errors: (errors: Record<string, string[]>) => {
    logger.debug('Validation errors:', errors);
    // In a real app, you'd show these in the UI
  },
  show_not_found: () => {
    logger.debug('Resource not found');
    // In a real app, you'd show a 404 page or message
  },
  show_permission_error: () => {
    logger.debug('Permission denied');
    // In a real app, you'd show a permission error message
  },
  redirect_to_login: () => {
    logger.debug('Redirecting to login');
    // In a real app, you'd navigate to login screen
  }
};

// Utility functions
export const isRetryableRequest = (config: { method?: string }): boolean => {
  const retryableMethods = ['GET', 'PUT', 'PATCH'];
  return retryableMethods.includes(config.method || 'GET');
};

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

// Error formatting for display
export const formatErrorForDisplay = (error: ApiError): string => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  
  if (error.message) {
    return error.message;
  }
  
  return getUserFriendlyMessage(error);
};

// Error categorization
export const categorizeError = (error: ApiError): {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  userAction: string;
} => {
  const errorType = mapErrorType(error);
  const strategy = getErrorStrategy(error);
  
  let severity: 'low' | 'medium' | 'high' | 'critical' = 'medium';
  
  if (errorType === ERROR_TYPE_MAP.AUTH_ERROR) {
    severity = 'high';
  } else if (errorType === ERROR_TYPE_MAP.SERVER_ERROR) {
    severity = 'critical';
  } else if (errorType === ERROR_TYPE_MAP.NETWORK_ERROR) {
    severity = 'medium';
  } else if (errorType === ERROR_TYPE_MAP.VALIDATION_ERROR) {
    severity = 'low';
  }
  
  return {
    type: errorType.message,
    severity,
    userAction: strategy.action
  };
};
