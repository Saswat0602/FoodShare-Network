// Retry utility for API requests
interface RetryOptions {
  maxAttempts?: number;
  baseDelay?: number;
  retryCondition?: (error: unknown) => boolean;
  onRetry?: (attempt: number, error: unknown) => void;
  onMaxAttemptsReached?: (error: unknown) => void;
}

interface RetryResult<T> {
  success: boolean;
  data?: T;
  error?: unknown;
  attempts: number;
}

export const retryManager = {
  retry: async <T>(fn: () => Promise<T>, attempts = 3): Promise<T> => {
    try {
      return await fn();
    } catch (error) {
      if (attempts <= 1) {
        throw error;
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
      return retryManager.retry(fn, attempts - 1);
    }
  },

  execute: async <T>(
    fn: () => Promise<T>, 
    options: RetryOptions = {}
  ): Promise<RetryResult<T>> => {
    const { 
      maxAttempts = 3, 
      baseDelay = 1000, 
      retryCondition = () => true,
      onRetry,
      onMaxAttemptsReached
    } = options;

    let lastError: unknown;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const data = await fn();
        return {
          success: true,
          data,
          attempts: attempt
        };
      } catch (error) {
        lastError = error;
        
        if (attempt === maxAttempts || !retryCondition(error)) {
          if (attempt === maxAttempts && onMaxAttemptsReached) {
            onMaxAttemptsReached(error);
          }
          break;
        }
        
        if (onRetry) {
          onRetry(attempt, error);
        }
        
        // Exponential backoff
        const delay = baseDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    return {
      success: false,
      error: lastError,
      attempts: maxAttempts
    };
  }
};