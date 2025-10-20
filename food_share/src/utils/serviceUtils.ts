/**
 * Service Utilities - Common patterns for API services
 * Provides reusable functions for common service operations
 */

import { ParamBuilder } from './paramBuilder';
import { logger } from './logger';

export interface ServiceResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface FilterOptions {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: any;
}

export class ServiceUtils {
  /**
   * Build parameters for common filter patterns
   */
  static buildFilterParams(filters: FilterOptions, excludeKeys: string[] = []): URLSearchParams {
    return ParamBuilder.buildSimpleParams(filters, excludeKeys);
  }

  /**
   * Build parameters with boolean field handling
   */
  static buildFilterParamsWithBooleans(
    filters: FilterOptions, 
    booleanFields: string[] = [], 
    excludeKeys: string[] = []
  ): URLSearchParams {
    const mappings = ParamBuilder.createMappings(filters, [], booleanFields);
    return ParamBuilder.buildParams(filters, mappings);
  }

  /**
   * Build parameters with array field handling
   */
  static buildFilterParamsWithArrays(
    filters: FilterOptions,
    arrayFields: string[] = [],
    booleanFields: string[] = [],
    excludeKeys: string[] = []
  ): URLSearchParams {
    const mappings = ParamBuilder.createMappings(filters, arrayFields, booleanFields);
    return ParamBuilder.buildParams(filters, mappings);
  }

  /**
   * Create a standardized error handler
   */
  static handleError(error: any, context: string): never {
    logger.error(`Error in ${context}:`, error);
    throw error;
  }

  /**
   * Create a standardized success response
   */
  static createSuccessResponse<T>(data: T, message?: string): ServiceResponse<T> {
    return {
      data,
      message,
      success: true
    };
  }

  /**
   * Create a standardized error response
   */
  static createErrorResponse<T>(message: string, data?: T): ServiceResponse<T> {
    return {
      data: data as T,
      message,
      success: false
    };
  }

  /**
   * Validate required fields
   */
  static validateRequiredFields(data: any, requiredFields: string[]): void {
    const missingFields = requiredFields.filter(field => !data[field]);
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }
  }

  /**
   * Sanitize data by removing undefined/null values
   */
  static sanitizeData<T>(data: T): Partial<T> {
    const sanitized: any = {};
    Object.entries(data as any).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        sanitized[key] = value;
      }
    });
    return sanitized;
  }

  /**
   * Create pagination parameters
   */
  static createPaginationParams(page: number = 1, limit: number = 10): URLSearchParams {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    return params;
  }

  /**
   * Merge multiple URLSearchParams objects
   */
  static mergeParams(...paramsArray: URLSearchParams[]): URLSearchParams {
    const merged = new URLSearchParams();
    paramsArray.forEach(params => {
      params.forEach((value, key) => {
        merged.append(key, value);
      });
    });
    return merged;
  }
}
