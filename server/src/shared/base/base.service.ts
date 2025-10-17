import { Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { ErrorHandlerUtil } from '../utils/error-handler.util';
import {
  ResourceNotFoundError,
  ResourceAlreadyExistsError,
  ValidationError,
  AuthorizationError,
} from '../errors/custom-errors';

/**
 * Base service class with common error handling patterns
 * All services can extend this for consistent behavior
 */
export abstract class BaseService {
  protected abstract readonly logger: Logger;
  protected abstract readonly serviceName: string;

  /**
   * Find entity by ID or throw not found error
   */
  protected async findByIdOrFail<T>(
    prisma: PrismaService,
    model: string,
    id: string,
    include?: any,
  ): Promise<T> {
    return ErrorHandlerUtil.findOrFail(
      async () => {
        const entity = await (prisma as any)[model].findUnique({
          where: { id },
          include,
        });
        return entity;
      },
      model,
      { id },
    );
  }

  /**
   * Check if entity exists, throw error if it does
   */
  protected async ensureDoesNotExist(
    prisma: PrismaService,
    model: string,
    where: any,
    resourceName?: string,
  ): Promise<void> {
    const exists = await (prisma as any)[model].findFirst({ where });
    
    if (exists) {
      throw new ResourceAlreadyExistsError(
        resourceName || model,
        { where },
      );
    }
  }

  /**
   * Validate ownership of a resource
   */
  protected validateOwnership(
    resourceOwnerId: string,
    userId: string,
    resourceName: string = 'resource',
  ): void {
    if (resourceOwnerId !== userId) {
      throw new AuthorizationError(
        `You can only access your own ${resourceName}`,
        { resourceOwnerId, userId },
      );
    }
  }

  /**
   * Validate array is not empty
   */
  protected validateNotEmpty<T>(
    array: T[],
    fieldName: string,
  ): void {
    if (!array || array.length === 0) {
      throw new ValidationError(
        `${fieldName} cannot be empty`,
        { field: fieldName },
      );
    }
  }

  /**
   * Validate required field
   */
  protected validateRequired(
    value: any,
    fieldName: string,
  ): void {
    if (value === null || value === undefined || value === '') {
      throw new ValidationError(
        `${fieldName} is required`,
        { field: fieldName },
      );
    }
  }

  /**
   * Validate numeric range
   */
  protected validateRange(
    value: number,
    min: number,
    max: number,
    fieldName: string,
  ): void {
    if (value < min || value > max) {
      throw new ValidationError(
        `${fieldName} must be between ${min} and ${max}`,
        { field: fieldName, value, min, max },
      );
    }
  }

  /**
   * Validate string length
   */
  protected validateLength(
    value: string,
    min: number,
    max: number,
    fieldName: string,
  ): void {
    if (value.length < min || value.length > max) {
      throw new ValidationError(
        `${fieldName} must be between ${min} and ${max} characters`,
        { field: fieldName, length: value.length, min, max },
      );
    }
  }

  /**
   * Execute operation with automatic error handling
   */
  protected async execute<T>(
    operation: () => Promise<T>,
    operationName: string,
  ): Promise<T> {
    return ErrorHandlerUtil.tryCatch(
      operation,
      `${this.serviceName}.${operationName} failed`,
      `${this.serviceName}.${operationName}`,
    );
  }

  /**
   * Execute database operation with Prisma error handling
   */
  protected async executePrisma<T>(
    operation: () => Promise<T>,
    operationName: string,
  ): Promise<T> {
    return ErrorHandlerUtil.withPrismaErrorHandling(
      operation,
      `${this.serviceName}.${operationName}`,
    );
  }

  /**
   * Log service operation
   */
  protected logOperation(
    operation: string,
    metadata?: Record<string, any>,
  ): void {
    this.logger.log(
      `[${this.serviceName}.${operation}]${metadata ? ' ' + JSON.stringify(metadata) : ''}`,
    );
  }

  /**
   * Log warning
   */
  protected logWarning(
    message: string,
    metadata?: Record<string, any>,
  ): void {
    this.logger.warn(
      `[${this.serviceName}] ${message}${metadata ? ' ' + JSON.stringify(metadata) : ''}`,
    );
  }

  /**
   * Log error
   */
  protected logError(
    error: any,
    operation: string,
    metadata?: Record<string, any>,
  ): void {
    ErrorHandlerUtil.logError(
      error,
      `${this.serviceName}.${operation}`,
      metadata,
    );
  }

  /**
   * Paginate results
   */
  protected paginate<T>(
    data: T[],
    page: number,
    limit: number,
    total: number,
  ): {
    data: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  } {
    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }
}

