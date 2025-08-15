import { handleError, shouldRetry, getRetryDelay, AppError } from './errorHandler';

export interface RetryOptions {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  onRetry?: (attempt: number, error: AppError) => void;
  onMaxAttemptsReached?: (error: AppError) => void;
}

export const DEFAULT_RETRY_OPTIONS: RetryOptions = {
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
};

export interface RetryResult<T> {
  success: boolean;
  data?: T;
  error?: AppError;
  attempts: number;
}

export const retryOperation = async <T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<RetryResult<T>> => {
  const config = { ...DEFAULT_RETRY_OPTIONS, ...options };
  let lastError: AppError;

  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    try {
      const result = await operation();
      return {
        success: true,
        data: result,
        attempts: attempt,
      };
    } catch (error) {
      lastError = handleError(error);
      
      // Don't retry on the last attempt
      if (attempt === config.maxAttempts) {
        if (config.onMaxAttemptsReached) {
          config.onMaxAttemptsReached(lastError);
        }
        return {
          success: false,
          error: lastError,
          attempts: attempt,
        };
      }

      // Check if error is retryable
      if (!shouldRetry(lastError)) {
        return {
          success: false,
          error: lastError,
          attempts: attempt,
        };
      }

      // Call onRetry callback if provided
      if (config.onRetry) {
        config.onRetry(attempt, lastError);
      }

      // Calculate delay and wait
      const delay = getRetryDelay(attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  // This should never be reached
  return {
    success: false,
    error: lastError!,
    attempts: config.maxAttempts,
  };
};

// Specialized retry functions for different scenarios
export const retryApiCall = async <T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<RetryResult<T>> => {
  const apiOptions: RetryOptions = {
    ...DEFAULT_RETRY_OPTIONS,
    ...options,
    maxAttempts: options.maxAttempts || 2, // API calls typically need fewer retries
  };

  return retryOperation(operation, apiOptions);
};

export const retryNetworkOperation = async <T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<RetryResult<T>> => {
  const networkOptions: RetryOptions = {
    ...DEFAULT_RETRY_OPTIONS,
    ...options,
    maxAttempts: options.maxAttempts || 3, // Network operations can benefit from more retries
  };

  return retryOperation(operation, networkOptions);
};

// Hook for retrying operations with React state
export const useRetry = () => {
  const retryWithState = async <T>(
    operation: () => Promise<T>,
    options: Partial<RetryOptions> = {}
  ): Promise<T> => {
    const result = await retryOperation(operation, options);
    
    if (!result.success) {
      throw result.error;
    }
    
    return result.data!;
  };

  return { retryWithState };
};

// Utility for creating retryable API calls
export const createRetryableApiCall = <T>(
  apiCall: () => Promise<T>,
  options: Partial<RetryOptions> = {}
) => {
  return () => retryApiCall(apiCall, options);
};

// Utility for creating retryable network operations
export const createRetryableNetworkOperation = <T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
) => {
  return () => retryNetworkOperation(operation, options);
};
