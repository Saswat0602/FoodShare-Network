'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from './useToast';
import {
  transformError,
  FrontendErrorHandler,
  getUserFriendlyMessage,
  errorLogger,
  type ApiError,
} from '../lib/error-handler';

/**
 * Custom hook for consistent error handling across the application
 * 
 * Usage:
 * const { handleError, handleAsyncError } = useErrorHandler();
 * 
 * // In try-catch:
 * try {
 *   await operation();
 * } catch (error) {
 *   handleError(error, { showToast: true });
 * }
 * 
 * // Or wrap async operation:
 * const result = await handleAsyncError(
 *   async () => await operation(),
 *   { showToast: true, redirectOnAuth: true }
 * );
 */
export function useErrorHandler() {
  const router = useRouter();
  const toast = useToast();

  /**
   * Handle error with automatic toast and logging
   */
  const handleError = useCallback(
    (
      error: unknown,
      options: {
        showToast?: boolean;
        customMessage?: string;
        redirectOnAuth?: boolean;
        context?: string;
      } = {}
    ): ApiError => {
      const {
        showToast = true,
        customMessage,
        redirectOnAuth = true,
        context,
      } = options;

      // Transform error
      const apiError = FrontendErrorHandler.handle(error, {
        logError: true,
        customMessage: context,
      });

      // Show toast notification
      if (showToast) {
        const message = customMessage || getUserFriendlyMessage(apiError);
        
        if (apiError.statusCode >= 500) {
          toast.error(message);
        } else if (apiError.isValidationError) {
          toast.warning(message);
        } else if (apiError.isAuthError) {
          toast.error(message);
        } else {
          toast.error(message);
        }
      }

      // Handle auth errors
      if (redirectOnAuth && (apiError.isAuthError || apiError.code === 'TOKEN_EXPIRED')) {
        // Clear auth state
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        
        // Redirect to login
        const currentPath = window.location.pathname;
        router.push(`/auth/login?returnTo=${encodeURIComponent(currentPath)}`);
      }

      return apiError;
    },
    [router, toast]
  );

  /**
   * Wrap async operation with error handling
   */
  const handleAsyncError = useCallback(
    async <T,>(
      operation: () => Promise<T>,
      options: {
        showToast?: boolean;
        customMessage?: string;
        redirectOnAuth?: boolean;
        context?: string;
        onError?: (error: ApiError) => void;
      } = {}
    ): Promise<T | null> => {
      try {
        return await operation();
      } catch (error) {
        const apiError = handleError(error, options);
        
        // Call custom error handler if provided
        if (options.onError) {
          options.onError(apiError);
        }
        
        return null;
      }
    },
    [handleError]
  );

  /**
   * Handle error with retry logic
   */
  const handleWithRetry = useCallback(
    async <T,>(
      operation: () => Promise<T>,
      options: {
        maxRetries?: number;
        showToast?: boolean;
        context?: string;
      } = {}
    ): Promise<T | null> => {
      const { maxRetries = 3, showToast = true, context } = options;

      try {
        let lastError: unknown;

        for (let attempt = 0; attempt < maxRetries; attempt++) {
          try {
            return await operation();
          } catch (error) {
            lastError = error;
            const apiError = transformError(error);

            // Don't retry if not retryable
            if (!FrontendErrorHandler.isRetryable(apiError)) {
              throw error;
            }

            // Don't retry on last attempt
            if (attempt < maxRetries - 1) {
              const delay = FrontendErrorHandler.getRetryDelay(apiError, attempt);
              await new Promise(resolve => setTimeout(resolve, delay));
            }
          }
        }

        throw lastError;
      } catch (error) {
        return handleAsyncError(operation, { showToast, context });
      }
    },
    [handleAsyncError]
  );

  /**
   * Get validation errors from error
   */
  const getValidationErrors = useCallback((error: unknown): Record<string, string[]> | null => {
    const apiError = transformError(error);
    return FrontendErrorHandler.getValidationErrors(apiError);
  }, []);

  /**
   * Check if error is retryable
   */
  const isRetryable = useCallback((error: unknown): boolean => {
    const apiError = transformError(error);
    return FrontendErrorHandler.isRetryable(apiError);
  }, []);

  /**
   * Get recent error logs
   */
  const getRecentErrors = useCallback((count: number = 10) => {
    return errorLogger.getRecentLogs(count);
  }, []);

  /**
   * Clear error logs
   */
  const clearErrors = useCallback(() => {
    errorLogger.clearLogs();
  }, []);

  return {
    handleError,
    handleAsyncError,
    handleWithRetry,
    getValidationErrors,
    isRetryable,
    getRecentErrors,
    clearErrors,
  };
}

/**
 * Example Usage in Components:
 * 
 * function MyComponent() {
 *   const { handleAsyncError } = useErrorHandler();
 * 
 *   const handleSubmit = async (data) => {
 *     const result = await handleAsyncError(
 *       async () => await api.createDonation(data),
 *       {
 *         showToast: true,
 *         customMessage: 'Failed to create donation',
 *         context: 'DonationForm.submit'
 *       }
 *     );
 * 
 *     if (result) {
 *       // Success
 *       router.push('/donations');
 *     }
 *   };
 * }
 */

