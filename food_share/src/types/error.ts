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
