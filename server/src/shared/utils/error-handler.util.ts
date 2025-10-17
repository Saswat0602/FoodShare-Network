import { Logger } from '@nestjs/common';
import {
  CustomError,
  AuthenticationError,
  AuthorizationError,
  ValidationError,
  ResourceNotFoundError,
  ResourceAlreadyExistsError,
  DatabaseError,
  ExternalServiceError,
  RateLimitError,
  BusinessLogicError,
  FileUploadError,
  FileNotFoundError,
} from '../errors/custom-errors';

/**
 * Standardized error handling utilities for consistent error management
 */
export class ErrorHandlerUtil {
  private static logger = new Logger('ErrorHandler');

  /**
   * Wrap async functions with automatic error handling and logging
   */
  static asyncHandler<T>(
    fn: (...args: any[]) => Promise<T>,
    context: string = 'AsyncOperation',
  ): (...args: any[]) => Promise<T> {
    return async (...args: any[]): Promise<T> => {
      try {
        return await fn(...args);
      } catch (error) {
        this.handleError(error, context);
        throw error; // Re-throw after logging
      }
    };
  }

  /**
   * Handle errors with logging and optional transformation
   */
  static handleError(error: any, context: string = 'Unknown'): void {
    if (error instanceof CustomError) {
      // Custom errors are already well-formed, just log
      this.logger.error(
        `[${context}] ${error.code}: ${error.message}`,
        error.stack,
      );
    } else if (error.name === 'PrismaClientKnownRequestError') {
      // Transform Prisma errors
      this.handlePrismaError(error, context);
    } else if (error.name === 'PrismaClientValidationError') {
      this.logger.error(
        `[${context}] Prisma Validation Error: ${error.message}`,
        error.stack,
      );
    } else {
      // Generic errors
      this.logger.error(
        `[${context}] Unexpected Error: ${error.message || 'Unknown error'}`,
        error.stack,
      );
    }
  }

  /**
   * Transform Prisma errors to custom errors
   */
  static handlePrismaError(error: any, context: string = 'Database'): never {
    const code = error.code;
    const meta = error.meta;

    switch (code) {
      case 'P2002':
        // Unique constraint violation
        const field = meta?.target?.[0] || 'field';
        throw new ResourceAlreadyExistsError(
          field.charAt(0).toUpperCase() + field.slice(1),
          { field, value: meta?.target },
        );

      case 'P2025':
        // Record not found
        throw new ResourceNotFoundError('Resource', {
          operation: meta?.cause || 'Unknown',
        });

      case 'P2003':
        // Foreign key constraint violation
        throw new DatabaseError(
          'Foreign key constraint failed',
          { field: meta?.field_name },
        );

      case 'P2014':
        // Required relation violation
        throw new ValidationError(
          'Invalid relation',
          { relation: meta?.relation_name },
        );

      case 'P2021':
        // Table does not exist
        throw new DatabaseError(
          `Table ${meta?.table} does not exist`,
          { table: meta?.table },
        );

      case 'P2024':
        // Connection timeout
        throw new DatabaseError(
          'Database connection timeout',
          { timeout: true },
        );

      default:
        // Unknown Prisma error
        throw new DatabaseError(
          error.message || 'Database operation failed',
          { code, meta },
        );
    }
  }

  /**
   * Safe async execution with error catching
   */
  static async tryCatch<T>(
    operation: () => Promise<T>,
    errorMessage: string = 'Operation failed',
    context: string = 'Operation',
  ): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      this.handleError(error, context);
      
      // If error is already a CustomError, re-throw it
      if (error instanceof CustomError) {
        throw error;
      }
      
      // Otherwise, wrap in a BusinessLogicError
      throw new BusinessLogicError(errorMessage, {
        originalError: error instanceof Error ? error.message : String(error),
        context,
      });
    }
  }

  /**
   * Validate and throw custom error if condition fails
   */
  static assert(
    condition: boolean,
    errorType: 'auth' | 'validation' | 'notFound' | 'exists' | 'business',
    message: string,
    details?: any,
  ): void {
    if (!condition) {
      switch (errorType) {
        case 'auth':
          throw new AuthenticationError(message, details);
        case 'validation':
          throw new ValidationError(message, details);
        case 'notFound':
          throw new ResourceNotFoundError(message, details);
        case 'exists':
          throw new ResourceAlreadyExistsError(message, details);
        case 'business':
          throw new BusinessLogicError(message, details);
      }
    }
  }

  /**
   * Find resource or throw not found error
   */
  static async findOrFail<T>(
    findOperation: () => Promise<T | null>,
    resourceName: string,
    identifier?: any,
  ): Promise<T> {
    const resource = await findOperation();
    
    if (!resource) {
      throw new ResourceNotFoundError(resourceName, identifier);
    }
    
    return resource;
  }

  /**
   * Transform external service errors
   */
  static handleExternalError(
    error: any,
    serviceName: string,
    operation: string,
  ): never {
    const message =
      error.response?.data?.message ||
      error.message ||
      `${serviceName} ${operation} failed`;

    const details = {
      service: serviceName,
      operation,
      statusCode: error.response?.status,
      response: error.response?.data,
    };

    throw new ExternalServiceError(serviceName, message, details);
  }

  /**
   * Log error with context
   */
  static logError(
    error: any,
    context: string,
    metadata?: Record<string, any>,
  ): void {
    const errorInfo = {
      message: error.message,
      code: error.code || 'UNKNOWN',
      context,
      ...metadata,
    };

    if (error instanceof CustomError) {
      this.logger.error(
        `[${context}] ${error.code}: ${error.message}`,
        JSON.stringify(errorInfo),
      );
    } else {
      this.logger.error(
        `[${context}] Error: ${error.message}`,
        JSON.stringify(errorInfo),
      );
    }

    // Log stack trace in development
    if (process.env.NODE_ENV === 'development' && error.stack) {
      this.logger.debug(error.stack);
    }
  }

  /**
   * Create error response object for API
   */
  static createErrorResponse(error: any, path?: string): any {
    if (error instanceof CustomError) {
      return {
        message: error.message,
        code: error.code,
        details: error.details,
        timestamp: new Date().toISOString(),
        path,
      };
    }

    return {
      message: error.message || 'An error occurred',
      code: 'INTERNAL_ERROR',
      timestamp: new Date().toISOString(),
      path,
    };
  }

  /**
   * Wrap database operations with Prisma error handling
   */
  static async withPrismaErrorHandling<T>(
    operation: () => Promise<T>,
    context: string = 'Database',
  ): Promise<T> {
    try {
      return await operation();
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'name' in error && (error as any).name?.includes('Prisma')) {
        this.handlePrismaError(error, context);
      }
      throw error;
    }
  }

  /**
   * Retry operation with exponential backoff
   */
  static async retryWithBackoff<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000,
    context: string = 'Operation',
  ): Promise<T> {
    let lastError: any;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        if (attempt < maxRetries) {
          const delay = baseDelay * Math.pow(2, attempt - 1);
          this.logger.warn(
            `[${context}] Attempt ${attempt} failed, retrying in ${delay}ms...`,
          );
          await this.sleep(delay);
        }
      }
    }

    this.logger.error(
      `[${context}] All ${maxRetries} attempts failed`,
      lastError.stack,
    );
    throw lastError;
  }

  /**
   * Sleep utility for retry backoff
   */
  private static sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Validate input and throw validation error if invalid
   */
  static validateInput(
    condition: boolean,
    field: string,
    message: string,
  ): void {
    if (!condition) {
      throw new ValidationError(`Invalid ${field}: ${message}`, { field });
    }
  }

  /**
   * Check authorization and throw if unauthorized
   */
  static checkAuthorization(
    condition: boolean,
    resource: string,
    action: string,
  ): void {
    if (!condition) {
      throw new AuthorizationError(
        `Not authorized to ${action} ${resource}`,
        { resource, action },
      );
    }
  }

  /**
   * Check authentication and throw if not authenticated
   */
  static checkAuthentication(
    isAuthenticated: boolean,
    message: string = 'Authentication required',
  ): void {
    if (!isAuthenticated) {
      throw new AuthenticationError(message);
    }
  }

  /**
   * Safe JSON parse with error handling
   */
  static safeJsonParse<T>(
    json: string,
    defaultValue: T,
    context: string = 'JSONParse',
  ): T {
    try {
      return JSON.parse(json);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Invalid JSON';
      this.logger.warn(`[${context}] Failed to parse JSON: ${errorMessage}`);
      return defaultValue;
    }
  }

  /**
   * Combine multiple errors into one
   */
  static combineErrors(
    errors: Error[],
    message: string = 'Multiple errors occurred',
  ): BusinessLogicError {
    const errorMessages = errors.map((e) => e.message);
    return new BusinessLogicError(message, {
      errors: errorMessages,
      count: errors.length,
    });
  }
}

