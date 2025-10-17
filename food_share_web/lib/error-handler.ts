/**
 * Comprehensive Frontend Error Handling System
 * 
 * This module provides:
 * - Type-safe error handling
 * - Consistent error transformation
 * - Automatic error logging
 * - Error recovery strategies
 * - User-friendly error messages
 */

import { AxiosError } from 'axios';

// ============================================
// ERROR TYPES & INTERFACES
// ============================================

export interface ApiErrorResponse {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
  timestamp?: string;
  context?: string;
}

export interface ApiError {
  message: string;
  code: string;
  statusCode: number;
  details?: Record<string, unknown>;
  isNetworkError?: boolean;
  isAuthError?: boolean;
  isValidationError?: boolean;
}

export interface ErrorHandlingOptions {
  showToast?: boolean;
  logError?: boolean;
  throwError?: boolean;
  customMessage?: string;
}

// ============================================
// ERROR TRANSFORMATION
// ============================================

/**
 * Transform any error into a standardized ApiError
 */
export function transformError(error: unknown): ApiError {
  // Axios error
  if (error && typeof error === 'object' && 'isAxiosError' in error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    
    if (axiosError.response) {
      // Server responded with error
      const data = axiosError.response.data;
      return {
        message: data?.message || axiosError.message || 'An error occurred',
        code: data?.code || `HTTP_${axiosError.response.status}`,
        statusCode: axiosError.response.status,
        details: data?.details,
        isNetworkError: false,
        isAuthError: axiosError.response.status === 401,
        isValidationError: axiosError.response.status === 400 || axiosError.response.status === 422,
      };
    } else if (axiosError.request) {
      // Network error - no response received
      return {
        message: 'Network error. Please check your internet connection.',
        code: 'NETWORK_ERROR',
        statusCode: 0,
        isNetworkError: true,
        isAuthError: false,
        isValidationError: false,
      };
    }
  }

  // Standard Error object
  if (error instanceof Error) {
    return {
      message: error.message,
      code: 'UNKNOWN_ERROR',
      statusCode: 500,
      isNetworkError: false,
      isAuthError: false,
      isValidationError: false,
    };
  }

  // String error
  if (typeof error === 'string') {
    return {
      message: error,
      code: 'STRING_ERROR',
      statusCode: 500,
      isNetworkError: false,
      isAuthError: false,
      isValidationError: false,
    };
  }

  // Unknown error type
  return {
    message: 'An unexpected error occurred',
    code: 'UNKNOWN_ERROR',
    statusCode: 500,
    isNetworkError: false,
    isAuthError: false,
    isValidationError: false,
  };
}

/**
 * Get user-friendly error message
 */
export function getUserFriendlyMessage(error: ApiError): string {
  const messageMap: Record<string, string> = {
    'NETWORK_ERROR': 'Unable to connect. Please check your internet connection.',
    'AUTH_ERROR': 'Authentication failed. Please log in again.',
    'TOKEN_EXPIRED': 'Your session has expired. Please log in again.',
    'VALIDATION_ERROR': 'Please check your input and try again.',
    'RESOURCE_NOT_FOUND': 'The requested resource was not found.',
    'RESOURCE_EXISTS': 'This resource already exists.',
    'RATE_LIMIT_ERROR': 'Too many requests. Please wait a moment and try again.',
    'PERMISSION_DENIED': 'You don\'t have permission to perform this action.',
    'FILE_UPLOAD_ERROR': 'File upload failed. Please try again.',
    'DATABASE_ERROR': 'A database error occurred. Please try again later.',
    'EXTERNAL_SERVICE_ERROR': 'External service is unavailable. Please try again later.',
  };

  return messageMap[error.code] || error.message || 'Something went wrong. Please try again.';
}

// ============================================
// ERROR LOGGING
// ============================================

export interface ErrorLogEntry {
  timestamp: string;
  error: ApiError;
  context?: string;
  userAgent?: string;
  url?: string;
  userId?: string;
}

class ErrorLogger {
  private logs: ErrorLogEntry[] = [];
  private maxLogs = 100;

  log(error: ApiError, context?: string): void {
    const entry: ErrorLogEntry = {
      timestamp: new Date().toISOString(),
      error,
      context,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
    };

    this.logs.push(entry);

    // Keep only last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error(`[${context || 'Error'}]`, error);
    }

    // In production, you might want to send to error tracking service
    // Example: Sentry.captureException(error);
  }

  getLogs(): ErrorLogEntry[] {
    return [...this.logs];
  }

  getRecentLogs(count: number = 10): ErrorLogEntry[] {
    return this.logs.slice(-count);
  }

  clearLogs(): void {
    this.logs = [];
  }
}

export const errorLogger = new ErrorLogger();

// ============================================
// ERROR HANDLING UTILITIES
// ============================================

export class FrontendErrorHandler {
  /**
   * Handle error with automatic logging and toast notification
   */
  static handle(
    error: unknown,
    options: ErrorHandlingOptions = {},
  ): ApiError {
    const {
      showToast = false,
      logError: shouldLog = true,
      throwError = false,
      customMessage,
    } = options;

    const apiError = transformError(error);

    // Log error
    if (shouldLog) {
      errorLogger.log(apiError, options.customMessage);
    }

    // Show toast if requested (needs to be handled by caller)
    if (showToast) {
      // Note: Toast should be shown by caller using useToast hook
      console.warn('Toast requested but must be shown by caller');
    }

    // Throw if requested
    if (throwError) {
      throw apiError;
    }

    return apiError;
  }

  /**
   * Check if error is retryable
   */
  static isRetryable(error: ApiError): boolean {
    // Network errors are retryable
    if (error.isNetworkError) {
      return true;
    }

    // 5xx server errors are retryable
    if (error.statusCode >= 500 && error.statusCode < 600) {
      return true;
    }

    // 429 (rate limit) is retryable after delay
    if (error.statusCode === 429) {
      return true;
    }

    return false;
  }

  /**
   * Get recommended retry delay in milliseconds
   */
  static getRetryDelay(error: ApiError, retryCount: number = 0): number {
    // Rate limit error - extract from Retry-After header if available
    if (error.statusCode === 429) {
      return 60000; // 1 minute default
    }

    // Network error - exponential backoff
    if (error.isNetworkError) {
      return Math.min(1000 * Math.pow(2, retryCount), 30000); // Max 30s
    }

    // Server error - linear backoff
    if (error.statusCode >= 500) {
      return Math.min(2000 * (retryCount + 1), 10000); // Max 10s
    }

    return 1000; // Default 1s
  }

  /**
   * Get error recovery action
   */
  static getRecoveryAction(error: ApiError): 'retry' | 'login' | 'ignore' | 'reload' {
    if (error.isAuthError || error.code === 'TOKEN_EXPIRED') {
      return 'login';
    }

    if (this.isRetryable(error)) {
      return 'retry';
    }

    if (error.code === 'DATABASE_ERROR' || error.code === 'EXTERNAL_SERVICE_ERROR') {
      return 'reload';
    }

    return 'ignore';
  }

  /**
   * Extract validation errors from error response
   */
  static getValidationErrors(error: ApiError): Record<string, string[]> | null {
    if (!error.isValidationError || !error.details) {
      return null;
    }

    // Handle class-validator format
    if (Array.isArray(error.details)) {
      const validationErrors: Record<string, string[]> = {};
      error.details.forEach((err: Record<string, unknown>) => {
        if (err.property && err.constraints && typeof err.property === 'string') {
          validationErrors[err.property] = Object.values(err.constraints as Record<string, string>);
        }
      });
      return validationErrors;
    }

    // Handle simple object format
    if (typeof error.details === 'object') {
      return error.details as Record<string, string[]>;
    }

    return null;
  }
}

// ============================================
// ASYNC OPERATION WRAPPER
// ============================================

export interface AsyncOperationResult<T> {
  data?: T;
  error?: ApiError;
  isSuccess: boolean;
}

/**
 * Safely execute async operation with error handling
 */
export async function safeAsync<T>(
  operation: () => Promise<T>,
  context?: string,
): Promise<AsyncOperationResult<T>> {
  try {
    const data = await operation();
    return {
      data,
      isSuccess: true,
    };
  } catch (error) {
    const apiError = FrontendErrorHandler.handle(error, {
      logError: true,
      customMessage: context,
    });

    return {
      error: apiError,
      isSuccess: false,
    };
  }
}

/**
 * Execute async operation with retry logic
 */
export async function retryAsync<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  context?: string,
): Promise<T> {
  let lastError: ApiError | undefined;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      const apiError = transformError(error);
      lastError = apiError;

      // Don't retry if error is not retryable
      if (!FrontendErrorHandler.isRetryable(apiError)) {
        throw apiError;
      }

      // Don't retry on last attempt
      if (attempt < maxRetries - 1) {
        const delay = FrontendErrorHandler.getRetryDelay(apiError, attempt);
        console.log(`[${context}] Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms`);
        await sleep(delay);
      }
    }
  }

  // All retries failed
  errorLogger.log(lastError!, `${context} - All retries failed`);
  throw lastError;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Create error boundary component helper
 */
export function createErrorMessage(
  error: unknown,
  fallback: string = 'Something went wrong',
): string {
  const apiError = transformError(error);
  return getUserFriendlyMessage(apiError) || fallback;
}

/**
 * Check if error should trigger logout
 */
export function shouldLogout(error: ApiError): boolean {
  return (
    error.isAuthError ||
    error.code === 'TOKEN_EXPIRED' ||
    error.code === 'INVALID_TOKEN' ||
    error.statusCode === 401
  );
}

/**
 * Get error color for UI
 */
export function getErrorColor(error: ApiError): 'red' | 'yellow' | 'orange' {
  if (error.statusCode >= 500) return 'red';
  if (error.isAuthError || error.statusCode === 403) return 'orange';
  if (error.isValidationError) return 'yellow';
  return 'red';
}

// ============================================
// EXPORTS
// ============================================

// All exports are already exported inline above
// No need to re-export

