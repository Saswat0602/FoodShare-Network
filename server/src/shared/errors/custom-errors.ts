import { HttpException, HttpStatus } from '@nestjs/common';

// Base custom error class
export abstract class CustomError extends HttpException {
  constructor(
    message: string,
    statusCode: HttpStatus,
    public readonly code: string,
    public readonly details?: any,
  ) {
    super(
      {
        message,
        code,
        details,
        timestamp: new Date().toISOString(),
      },
      statusCode,
    );
  }
}

// Authentication errors
export class AuthenticationError extends CustomError {
  constructor(message: string = 'Authentication failed', details?: any) {
    super(message, HttpStatus.UNAUTHORIZED, 'AUTH_ERROR', details);
  }
}

export class AuthorizationError extends CustomError {
  constructor(message: string = 'Access denied', details?: any) {
    super(message, HttpStatus.FORBIDDEN, 'AUTHORIZATION_ERROR', details);
  }
}

export class TokenExpiredError extends CustomError {
  constructor(message: string = 'Token expired', details?: any) {
    super(message, HttpStatus.UNAUTHORIZED, 'TOKEN_EXPIRED', details);
  }
}

// Validation errors
export class ValidationError extends CustomError {
  constructor(message: string = 'Validation failed', details?: any) {
    super(message, HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', details);
  }
}

export class InvalidInputError extends CustomError {
  constructor(message: string = 'Invalid input provided', details?: any) {
    super(message, HttpStatus.BAD_REQUEST, 'INVALID_INPUT', details);
  }
}

// Resource errors
export class ResourceNotFoundError extends CustomError {
  constructor(resource: string = 'Resource', details?: any) {
    super(
      `${resource} not found`,
      HttpStatus.NOT_FOUND,
      'RESOURCE_NOT_FOUND',
      details,
    );
  }
}

export class ResourceAlreadyExistsError extends CustomError {
  constructor(resource: string = 'Resource', details?: any) {
    super(
      `${resource} already exists`,
      HttpStatus.CONFLICT,
      'RESOURCE_EXISTS',
      details,
    );
  }
}

export class ResourceConflictError extends CustomError {
  constructor(message: string = 'Resource conflict', details?: any) {
    super(message, HttpStatus.CONFLICT, 'RESOURCE_CONFLICT', details);
  }
}

// Database errors
export class DatabaseError extends CustomError {
  constructor(message: string = 'Database operation failed', details?: any) {
    super(message, HttpStatus.INTERNAL_SERVER_ERROR, 'DATABASE_ERROR', details);
  }
}

export class DatabaseConnectionError extends CustomError {
  constructor(message: string = 'Database connection failed', details?: any) {
    super(
      message,
      HttpStatus.SERVICE_UNAVAILABLE,
      'DB_CONNECTION_ERROR',
      details,
    );
  }
}

// External service errors
export class ExternalServiceError extends CustomError {
  constructor(
    service: string,
    message: string = 'External service error',
    details?: any,
  ) {
    super(message, HttpStatus.BAD_GATEWAY, 'EXTERNAL_SERVICE_ERROR', {
      service,
      ...details,
    });
  }
}

export class RateLimitError extends CustomError {
  constructor(message: string = 'Rate limit exceeded', details?: any) {
    super(message, HttpStatus.TOO_MANY_REQUESTS, 'RATE_LIMIT_ERROR', details);
  }
}

// Business logic errors
export class BusinessLogicError extends CustomError {
  constructor(message: string = 'Business logic error', details?: any) {
    super(message, HttpStatus.BAD_REQUEST, 'BUSINESS_LOGIC_ERROR', details);
  }
}

export class InsufficientPermissionsError extends CustomError {
  constructor(message: string = 'Insufficient permissions', details?: any) {
    super(message, HttpStatus.FORBIDDEN, 'INSUFFICIENT_PERMISSIONS', details);
  }
}

// File and upload errors
export class FileUploadError extends CustomError {
  constructor(message: string = 'File upload failed', details?: any) {
    super(message, HttpStatus.BAD_REQUEST, 'FILE_UPLOAD_ERROR', details);
  }
}

export class FileNotFoundError extends CustomError {
  constructor(message: string = 'File not found', details?: any) {
    super(message, HttpStatus.NOT_FOUND, 'FILE_NOT_FOUND', details);
  }
}

// Gamification specific errors
export class AchievementAlreadyUnlockedError extends CustomError {
  constructor(achievementId: string, details?: any) {
    super(
      `Achievement ${achievementId} is already unlocked`,
      HttpStatus.CONFLICT,
      'ACHIEVEMENT_ALREADY_UNLOCKED',
      details,
    );
  }
}

export class BadgeAlreadyAwardedError extends CustomError {
  constructor(badgeId: string, details?: any) {
    super(
      `Badge ${badgeId} is already awarded`,
      HttpStatus.CONFLICT,
      'BADGE_ALREADY_AWARDED',
      details,
    );
  }
}

// Matching specific errors
export class MatchingPreferencesNotFoundError extends CustomError {
  constructor(userId: string, details?: any) {
    super(
      `Matching preferences not found for user ${userId}`,
      HttpStatus.NOT_FOUND,
      'MATCHING_PREFERENCES_NOT_FOUND',
      details,
    );
  }
}

export class NoMatchesFoundError extends CustomError {
  constructor(
    message: string = 'No matches found for the given criteria',
    details?: any,
  ) {
    super(message, HttpStatus.NOT_FOUND, 'NO_MATCHES_FOUND', details);
  }
}

// Utility function to create error responses
export const createErrorResponse = (
  error: Error | CustomError,
  context?: string,
) => {
  if (error instanceof CustomError) {
    return {
      message: error.message,
      code: error.code,
      details: error.details,
      timestamp: new Date().toISOString(),
      context,
    };
  }

  return {
    message: error.message || 'Internal server error',
    code: 'INTERNAL_ERROR',
    details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    timestamp: new Date().toISOString(),
    context,
  };
};

// Error codes enum for consistency
export enum ErrorCodes {
  // Authentication
  AUTH_ERROR = 'AUTH_ERROR',
  AUTHORIZATION_ERROR = 'AUTHORIZATION_ERROR',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',

  // Validation
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_INPUT = 'INVALID_INPUT',

  // Resources
  RESOURCE_NOT_FOUND = 'RESOURCE_NOT_FOUND',
  RESOURCE_EXISTS = 'RESOURCE_EXISTS',
  RESOURCE_CONFLICT = 'RESOURCE_CONFLICT',

  // Database
  DATABASE_ERROR = 'DATABASE_ERROR',
  DB_CONNECTION_ERROR = 'DB_CONNECTION_ERROR',

  // External services
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
  RATE_LIMIT_ERROR = 'RATE_LIMIT_ERROR',

  // Business logic
  BUSINESS_LOGIC_ERROR = 'BUSINESS_LOGIC_ERROR',
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',

  // Files
  FILE_UPLOAD_ERROR = 'FILE_UPLOAD_ERROR',
  FILE_NOT_FOUND = 'FILE_NOT_FOUND',

  // Gamification
  ACHIEVEMENT_ALREADY_UNLOCKED = 'ACHIEVEMENT_ALREADY_UNLOCKED',
  BADGE_ALREADY_AWARDED = 'BADGE_ALREADY_AWARDED',

  // Matching
  MATCHING_PREFERENCES_NOT_FOUND = 'MATCHING_PREFERENCES_NOT_FOUND',
  NO_MATCHES_FOUND = 'NO_MATCHES_FOUND',

  // Generic
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}
