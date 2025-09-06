export interface RetryOptions {
  maxAttempts: number;
  baseDelay: number; // in milliseconds
  maxDelay: number; // in milliseconds
  backoffMultiplier: number;
  retryableErrors?: string[];
  onRetry?: (attempt: number, error: Error) => void;
}

export const DEFAULT_RETRY_OPTIONS: RetryOptions = {
  maxAttempts: 3,
  baseDelay: 1000, // 1 second
  maxDelay: 10000, // 10 seconds
  backoffMultiplier: 2,
  retryableErrors: [
    'ECONNRESET',
    'ECONNREFUSED',
    'ETIMEDOUT',
    'ENOTFOUND',
    'DATABASE_ERROR',
    'DB_CONNECTION_ERROR',
    'EXTERNAL_SERVICE_ERROR',
  ],
};

export interface RetryError extends Error {
  attempts: number;
  lastError: Error;
}

export const createRetryError = (
  message: string,
  attempts: number,
  lastError: Error,
): RetryError => {
  const error = new Error(message) as RetryError;
  error.name = 'RetryError';
  error.attempts = attempts;
  error.lastError = lastError;
  return error;
};

export const isRetryableError = (
  error: Error,
  retryableErrors: string[],
): boolean => {
  const errorMessage = error.message.toLowerCase();
  const errorName = error.name.toLowerCase();

  return retryableErrors.some(
    (retryableError) =>
      errorMessage.includes(retryableError.toLowerCase()) ||
      errorName.includes(retryableError.toLowerCase()),
  );
};

export const calculateDelay = (
  attempt: number,
  options: RetryOptions,
): number => {
  const delay =
    options.baseDelay * Math.pow(options.backoffMultiplier, attempt - 1);
  return Math.min(delay, options.maxDelay);
};

export const retry = async <T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {},
): Promise<T> => {
  const config = { ...DEFAULT_RETRY_OPTIONS, ...options };
  let lastError: Error;

  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Don't retry on the last attempt
      if (attempt === config.maxAttempts) {
        throw createRetryError(
          `Operation failed after ${config.maxAttempts} attempts`,
          attempt,
          lastError,
        );
      }

      // Check if error is retryable
      if (!isRetryableError(lastError, config.retryableErrors!)) {
        throw lastError;
      }

      // Call onRetry callback if provided
      if (config.onRetry) {
        config.onRetry(attempt, lastError);
      }

      // Calculate delay and wait
      const delay = calculateDelay(attempt, config);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  // This should never be reached, but TypeScript requires it
  throw createRetryError(
    `Operation failed after ${config.maxAttempts} attempts`,
    config.maxAttempts,
    lastError!,
  );
};

// Utility for database operations
export const retryDatabaseOperation = async <T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {},
): Promise<T> => {
  const dbOptions: RetryOptions = {
    ...DEFAULT_RETRY_OPTIONS,
    ...options,
    retryableErrors: [
      'DATABASE_ERROR',
      'DB_CONNECTION_ERROR',
      'ECONNRESET',
      'ECONNREFUSED',
      'ETIMEDOUT',
      'Connection terminated',
      'Connection lost',
    ],
  };

  return retry(operation, dbOptions);
};

// Utility for external API calls
export const retryApiCall = async <T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {},
): Promise<T> => {
  const apiOptions: RetryOptions = {
    ...DEFAULT_RETRY_OPTIONS,
    ...options,
    retryableErrors: [
      'EXTERNAL_SERVICE_ERROR',
      'ECONNRESET',
      'ECONNREFUSED',
      'ETIMEDOUT',
      'ENOTFOUND',
      'Network Error',
      'Request timeout',
    ],
  };

  return retry(operation, apiOptions);
};
