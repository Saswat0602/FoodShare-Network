
// Error types for frontend
export interface ApiError {
  message: string;
  code: string;
  details?: any;
  timestamp: string;
  context?: string;
}

export interface NetworkError {
  message: string;
  code: 'NETWORK_ERROR' | 'TIMEOUT_ERROR' | 'CONNECTION_ERROR';
  details?: any;
}

export interface ValidationError {
  message: string;
  field?: string;
  value?: any;
  code: 'VALIDATION_ERROR';
}

export interface AuthError {
  message: string;
  code: 'AUTH_ERROR' | 'TOKEN_EXPIRED' | 'INSUFFICIENT_PERMISSIONS';
  details?: any;
}

export type AppError = ApiError | NetworkError | ValidationError | AuthError;

// Error codes enum for consistency
export enum ErrorCodes {
  // Network errors
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  CONNECTION_ERROR = 'CONNECTION_ERROR',
  
  // API errors
  API_ERROR = 'API_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  
  // Auth errors
  AUTH_ERROR = 'AUTH_ERROR',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  
  // Business logic errors
  BUSINESS_LOGIC_ERROR = 'BUSINESS_LOGIC_ERROR',
  RESOURCE_NOT_FOUND = 'RESOURCE_NOT_FOUND',
  RESOURCE_EXISTS = 'RESOURCE_EXISTS',
  
  // Generic errors
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

// Error creation functions
export const createApiError = (
  message: string,
  code: string,
  details?: any,
  context?: string
): ApiError => ({
  message,
  code,
  details,
  timestamp: new Date().toISOString(),
  context,
});

export const createNetworkError = (
  message: string,
  code: NetworkError['code'] = 'NETWORK_ERROR',
  details?: any
): NetworkError => ({
  message,
  code,
  details,
});

export const createValidationError = (
  message: string,
  field?: string,
  value?: any
): ValidationError => ({
  message,
  field,
  value,
  code: 'VALIDATION_ERROR',
});

export const createAuthError = (
  message: string,
  code: AuthError['code'] = 'AUTH_ERROR',
  details?: any
): AuthError => ({
  message,
  code,
  details,
});

// Error parsing functions
export const parseApiError = (error: any): ApiError => {
  if (error?.response?.data) {
    const { message, code, details, timestamp, context } = error.response.data;
    return createApiError(
      message || 'API request failed',
      code || ErrorCodes.API_ERROR,
      details,
      context
    );
  }
  
  return createApiError(
    error?.message || 'Unknown API error',
    ErrorCodes.API_ERROR,
    error
  );
};

export const parseNetworkError = (error: any): NetworkError => {
  if (error?.code === 'NETWORK_ERROR' || error?.message?.includes('Network Error')) {
    return createNetworkError('Network connection failed', 'NETWORK_ERROR', error);
  }
  
  if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
    return createNetworkError('Request timeout', 'TIMEOUT_ERROR', error);
  }
  
  return createNetworkError('Connection error', 'CONNECTION_ERROR', error);
};

export const parseAuthError = (error: any): AuthError => {
  if (error?.response?.status === 401) {
    return createAuthError('Authentication failed', 'AUTH_ERROR', error);
  }
  
  if (error?.response?.status === 403) {
    return createAuthError('Access denied', 'INSUFFICIENT_PERMISSIONS', error);
  }
  
  if (error?.code === 'TOKEN_EXPIRED') {
    return createAuthError('Token expired', 'TOKEN_EXPIRED', error);
  }
  
  return createAuthError('Authentication error', 'AUTH_ERROR', error);
};

// Main error handler
export const handleError = (error: any): AppError => {
  // Handle API errors
  if (error?.response) {
    const status = error.response.status;
    
    if (status === 401 || status === 403) {
      return parseAuthError(error);
    }
    
    if (status >= 400 && status < 500) {
      return parseApiError(error);
    }
    
    if (status >= 500) {
      return createApiError('Server error', ErrorCodes.INTERNAL_ERROR, error);
    }
  }
  
  // Handle network errors
  if (error?.code === 'NETWORK_ERROR' || error?.message?.includes('Network')) {
    return parseNetworkError(error);
  }
  
  // Handle validation errors
  if (error?.code === 'VALIDATION_ERROR' || error?.response?.status === 422) {
    return parseApiError(error);
  }
  
  // Handle unknown errors
  return createApiError(
    error?.message || 'An unexpected error occurred',
    ErrorCodes.UNKNOWN_ERROR,
    error
  );
};

// Error logging
export const logError = (error: AppError, context?: string) => {
  const logData = {
    ...error,
    context,
    timestamp: new Date().toISOString(),
    userAgent: 'React Native App',
  };
  

  
  // In production, you would send to a logging service
  // Example: Analytics.track('error', logData);
};

// Error recovery strategies
export const shouldRetry = (error: AppError): boolean => {
  const retryableCodes = [
    ErrorCodes.NETWORK_ERROR,
    ErrorCodes.TIMEOUT_ERROR,
    ErrorCodes.CONNECTION_ERROR,
    ErrorCodes.INTERNAL_ERROR,
  ];
  
  return retryableCodes.includes(error.code as ErrorCodes);
};

export const getRetryDelay = (attempt: number): number => {
  const baseDelay = 1000; // 1 second
  const maxDelay = 10000; // 10 seconds
  const delay = baseDelay * Math.pow(2, attempt - 1);
  return Math.min(delay, maxDelay);
};

/**
 * Check if an error should be shown to the user
 * Don't show authentication errors for data fetching operations
 */
export const shouldShowErrorToUser = (error: AppError): boolean => {
  // Don't show authentication errors for data fetching
  if (error.code === ErrorCodes.AUTH_ERROR || error.code === ErrorCodes.TOKEN_EXPIRED) {
    return false;
  }
  
  // Don't show permission errors for data fetching
  if (error.code === ErrorCodes.INSUFFICIENT_PERMISSIONS) {
    return false;
  }
  
  // Show other errors
  return true;
};

// Error message formatting
export const formatErrorMessage = (error: AppError): string => {
  switch (error.code) {
    case ErrorCodes.NETWORK_ERROR:
      return 'Please check your internet connection and try again.';
    
    case ErrorCodes.TIMEOUT_ERROR:
      return 'Request timed out. Please try again.';
    
    case ErrorCodes.AUTH_ERROR:
      // Don't show auth prompts for data fetching - just return empty data
      return 'Unable to access this data at the moment.';
    
    case ErrorCodes.TOKEN_EXPIRED:
      // Only show session expired for critical operations
      return 'Your session has expired. Please log in again.';
    
    case ErrorCodes.INSUFFICIENT_PERMISSIONS:
      return 'You don\'t have permission to perform this action.';
    
    case ErrorCodes.VALIDATION_ERROR:
      return error.message || 'Please check your input and try again.';
    
    case ErrorCodes.RESOURCE_NOT_FOUND:
      return 'The requested resource was not found.';
    
    case ErrorCodes.RESOURCE_EXISTS:
      return 'This resource already exists.';
    
    default:
      return error.message || 'An unexpected error occurred. Please try again.';
  }
};

// Error categorization
export const categorizeError = (error: AppError): 'network' | 'auth' | 'validation' | 'server' | 'unknown' => {
  switch (error.code) {
    case ErrorCodes.NETWORK_ERROR:
    case ErrorCodes.TIMEOUT_ERROR:
    case ErrorCodes.CONNECTION_ERROR:
      return 'network';
    
    case ErrorCodes.AUTH_ERROR:
    case ErrorCodes.TOKEN_EXPIRED:
    case ErrorCodes.INSUFFICIENT_PERMISSIONS:
      return 'auth';
    
    case ErrorCodes.VALIDATION_ERROR:
      return 'validation';
    
    case ErrorCodes.INTERNAL_ERROR:
    case ErrorCodes.API_ERROR:
      return 'server';
    
    default:
      return 'unknown';
  }
};
