export interface RetryConfig {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  retryCondition?: (error: unknown) => boolean;
  onRetry?: (attempt: number, error: unknown) => void;
  onMaxAttemptsReached?: (error: unknown) => void;
}

export interface RetryResult<T> {
  success: boolean;
  data?: T;
  error?: Error;
  attempts: number;
  totalTime: number;
}

const defaultConfig: RetryConfig = {
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
  retryCondition: (error: unknown) => {
    // Retry on network errors, 5xx server errors, and rate limiting
    if (error && typeof error === 'object' && 'response' in error) {
      const response = (error as { response?: { status?: number } }).response;
      if (response?.status) {
        const status = response.status;
        return status >= 500 || status === 429 || status === 408;
      }
    }
    // Retry on network errors (no response)
    return !(error && typeof error === 'object' && 'response' in error);
  },
};

export class RetryManager {
  private config: RetryConfig;

  constructor(config: Partial<RetryConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
  }

  async execute<T>(
    operation: () => Promise<T>,
    customConfig?: Partial<RetryConfig>
  ): Promise<RetryResult<T>> {
    const finalConfig = { ...this.config, ...customConfig };
    const startTime = Date.now();
    let lastError: Error = new Error('Operation failed');

    for (let attempt = 1; attempt <= finalConfig.maxAttempts; attempt++) {
      try {
        const data = await operation();
        return {
          success: true,
          data,
          attempts: attempt,
          totalTime: Date.now() - startTime,
        };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        
        // Check if we should retry
        if (attempt === finalConfig.maxAttempts || 
            !finalConfig.retryCondition!(error)) {
          break;
        }

        // Call onRetry callback
        if (finalConfig.onRetry) {
          finalConfig.onRetry(attempt, error);
        }

        // Calculate delay with exponential backoff
        const delay = Math.min(
          finalConfig.baseDelay * Math.pow(finalConfig.backoffMultiplier, attempt - 1),
          finalConfig.maxDelay
        );

        // Wait before retrying
        await this.delay(delay);
      }
    }

    // Call onMaxAttemptsReached callback
    if (finalConfig.onMaxAttemptsReached) {
      finalConfig.onMaxAttemptsReached(lastError);
    }

    return {
      success: false,
      error: lastError,
      attempts: finalConfig.maxAttempts,
      totalTime: Date.now() - startTime,
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Global retry manager instance
export const retryManager = new RetryManager();

// Utility function for simple retry operations
export async function withRetry<T>(
  operation: () => Promise<T>,
  config?: Partial<RetryConfig>
): Promise<T> {
  const result = await retryManager.execute(operation, config);
  if (!result.success) {
    throw result.error;
  }
  return result.data!;
}

// Hook for React components
export function useRetry() {
  const retry = async <T>(
    operation: () => Promise<T>,
    config?: Partial<RetryConfig>
  ): Promise<RetryResult<T>> => {
    return retryManager.execute(operation, config);
  };

  return { retry };
}
