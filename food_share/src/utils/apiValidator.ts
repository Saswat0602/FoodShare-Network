/**
 * API Response Validator
 * Ensures consistent API response formats across the application
 */

interface BaseApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: { [key: string]: string[] };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  meta?: {
    timestamp: string;
    version: string;
    [key: string]: any;
  };
}

// Custom error class for validation errors
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

class ApiValidator {
  /**
   * Validate basic response structure
   */
  static validateResponse<T>(response: any): BaseApiResponse<T> {
    if (!response) {
      throw new ValidationError('Response is null or undefined');
    }

    if (typeof response !== 'object') {
      throw new ValidationError('Response must be an object');
    }

    // Check for success field
    if (typeof response.success !== 'boolean') {
      // If success field is missing, infer from presence of data
      response.success = !!response.data && !response.error;
    }

    return response as BaseApiResponse<T>;
  }

  /**
   * Validate paginated response
   */
  static validatePaginatedResponse<T>(response: any): BaseApiResponse<T[]> {
    const validatedResponse = this.validateResponse<T[]>(response);

    // Validate pagination object
    if (validatedResponse.pagination) {
      const { pagination } = validatedResponse;
      
      if (typeof pagination.page !== 'number' || pagination.page < 1) {
        throw new ValidationError('Invalid pagination page number');
      }
      
      if (typeof pagination.limit !== 'number' || pagination.limit < 1) {
        throw new ValidationError('Invalid pagination limit');
      }
      
      if (typeof pagination.total !== 'number' || pagination.total < 0) {
        throw new ValidationError('Invalid pagination total');
      }
      
      if (typeof pagination.totalPages !== 'number' || pagination.totalPages < 0) {
        throw new ValidationError('Invalid pagination totalPages');
      }
    }

    // Ensure data is array for paginated responses
    if (validatedResponse.data && !Array.isArray(validatedResponse.data)) {
      throw new ValidationError('Paginated response data must be an array');
    }

    return validatedResponse;
  }

  /**
   * Validate single item response
   */
  static validateSingleItemResponse<T>(response: any): BaseApiResponse<T> {
    const validatedResponse = this.validateResponse<T>(response);

    // Ensure data is not an array for single item responses
    if (validatedResponse.data && Array.isArray(validatedResponse.data)) {
      throw new ValidationError('Single item response data must not be an array');
    }

    return validatedResponse;
  }

  /**
   * Validate error response
   */
  static validateErrorResponse(response: any): BaseApiResponse {
    const validatedResponse = this.validateResponse(response);

    if (validatedResponse.success) {
      throw new ValidationError('Error response must have success: false');
    }

    if (!validatedResponse.error && !validatedResponse.message) {
      throw new ValidationError('Error response must have error or message field');
    }

    return validatedResponse;
  }

  /**
   * Extract data from validated response
   */
  static extractData<T>(response: BaseApiResponse<T>): T {
    if (!response.success) {
      const errorMessage = response.error || response.message || 'Unknown error occurred';
      throw new Error(errorMessage);
    }

    if (response.data === undefined) {
      throw new ValidationError('Response data is undefined');
    }

    return response.data;
  }

  /**
   * Extract paginated data from validated response
   */
  static extractPaginatedData<T>(response: BaseApiResponse<T[]>): {
    data: T[];
    pagination: NonNullable<BaseApiResponse['pagination']>;
  } {
    if (!response.success) {
      const errorMessage = response.error || response.message || 'Unknown error occurred';
      throw new Error(errorMessage);
    }

    const data = response.data || [];
    const pagination = response.pagination || {
      page: 1,
      limit: data.length,
      total: data.length,
      totalPages: 1,
    };

    return { data, pagination };
  }

  /**
   * Create standardized success response
   */
  static createSuccessResponse<T>(
    data: T,
    message?: string,
    pagination?: BaseApiResponse['pagination']
  ): BaseApiResponse<T> {
    return {
      success: true,
      data,
      message,
      pagination,
      meta: {
        timestamp: new Date().toISOString(),
        version: '1.0.0',
      },
    };
  }

  /**
   * Create standardized error response
   */
  static createErrorResponse(
    error: string,
    errors?: { [key: string]: string[] }
  ): BaseApiResponse {
    return {
      success: false,
      error,
      errors,
      meta: {
        timestamp: new Date().toISOString(),
        version: '1.0.0',
      },
    };
  }

  /**
   * Validate specific field types
   */
  static validateField(value: any, fieldName: string, type: string): void {
    switch (type) {
      case 'string':
        if (typeof value !== 'string') {
          throw new ValidationError(`${fieldName} must be a string`);
        }
        break;
      case 'number':
        if (typeof value !== 'number') {
          throw new ValidationError(`${fieldName} must be a number`);
        }
        break;
      case 'boolean':
        if (typeof value !== 'boolean') {
          throw new ValidationError(`${fieldName} must be a boolean`);
        }
        break;
      case 'array':
        if (!Array.isArray(value)) {
          throw new ValidationError(`${fieldName} must be an array`);
        }
        break;
      case 'object':
        if (typeof value !== 'object' || Array.isArray(value) || value === null) {
          throw new ValidationError(`${fieldName} must be an object`);
        }
        break;
      case 'date':
        if (!(value instanceof Date) && typeof value !== 'string') {
          throw new ValidationError(`${fieldName} must be a Date or date string`);
        }
        break;
      default:
        throw new ValidationError(`Unknown field type: ${type}`);
    }
  }

  /**
   * Validate required fields
   */
  static validateRequiredFields(
    data: any,
    requiredFields: { name: string; type: string }[]
  ): void {
    for (const field of requiredFields) {
      if (data[field.name] === undefined || data[field.name] === null) {
        throw new ValidationError(`Required field ${field.name} is missing`);
      }
      this.validateField(data[field.name], field.name, field.type);
    }
  }
}

export { ApiValidator };
export type { BaseApiResponse };
export default ApiValidator;
