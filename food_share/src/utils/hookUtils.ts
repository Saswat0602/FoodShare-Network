/**
 * Hook utilities to replace multiple if-else statements and complex conditionals
 * Following best practices with object-based mapping and strategy pattern
 */

import { useCallback, useMemo } from 'react';
import { logger } from './logger';

// ===== CONDITIONAL LOGIC UTILITIES =====
export const createConditionalHandler = <T extends Record<string, any>>(
  conditions: T,
  defaultHandler?: (...args: any[]) => void
) => {
  return useCallback((key: keyof T, ...args: any[]) => {
    const handler = conditions[key];
    if (handler && typeof handler === 'function') {
      return handler(...args);
    }
    if (defaultHandler) {
      return defaultHandler(...args);
    }
  }, [conditions, defaultHandler]);
};

// ===== STATUS-BASED HANDLERS =====
export const createStatusHandler = <T extends string>(
  statusHandlers: Record<T, () => void>,
  defaultHandler?: () => void
) => {
  return useCallback((status: T) => {
    const handler = statusHandlers[status];
    if (handler) {
      return handler();
    }
    if (defaultHandler) {
      return defaultHandler();
    }
  }, [statusHandlers, defaultHandler]);
};

// ===== ERROR HANDLING STRATEGIES =====
export const createErrorHandler = (
  errorStrategies: Record<string, (error: any) => void>,
  defaultStrategy?: (error: any) => void
) => {
  return useCallback((error: any) => {
    const errorType = error.response?.status || error.code || 'UNKNOWN';
    const strategy = errorStrategies[errorType];
    
    if (strategy) {
      return strategy(error);
    }
    
    if (defaultStrategy) {
      return defaultStrategy(error);
    }
    
    logger.error('Unhandled error:', error);
  }, [errorStrategies, defaultStrategy]);
};

// ===== LOADING STATE MANAGEMENT =====
export const createLoadingManager = () => {
  return useMemo(() => ({
    setLoading: (setter: (loading: boolean) => void) => (loading: boolean) => {
      setter(loading);
    },
    
    withLoading: async <T>(
      setter: (loading: boolean) => void,
      asyncFn: () => Promise<T>
    ): Promise<T> => {
      try {
        setter(true);
        return await asyncFn();
      } finally {
        setter(false);
      }
    },
    
    withErrorHandling: async <T>(
      setter: (loading: boolean) => void,
      errorSetter: (error: string | null) => void,
      asyncFn: () => Promise<T>
    ): Promise<T | null> => {
      try {
        setter(true);
        errorSetter(null);
        return await asyncFn();
      } catch (error: any) {
        errorSetter(error.message || 'An error occurred');
        return null;
      } finally {
        setter(false);
      }
    }
  }), []);
};

// ===== DATA TRANSFORMATION UTILITIES =====
export const createDataTransformer = <T, R>(
  transformers: Record<string, (data: T) => R>
) => {
  return useCallback((type: string, data: T): R | T => {
    const transformer = transformers[type];
    return transformer ? transformer(data) : data;
  }, [transformers]);
};

// ===== FILTER UTILITIES =====
export const createFilterManager = <T>(
  filters: Record<string, (item: T) => boolean>
) => {
  return useCallback((data: T[], activeFilters: string[]): T[] => {
    return data.filter(item => {
      return activeFilters.every(filterKey => {
        const filter = filters[filterKey];
        return filter ? filter(item) : true;
      });
    });
  }, [filters]);
};

// ===== SORT UTILITIES =====
export const createSortManager = <T>(
  sorters: Record<string, (a: T, b: T) => number>
) => {
  return useCallback((data: T[], sortKey: string, order: 'asc' | 'desc' = 'asc'): T[] => {
    const sorter = sorters[sortKey];
    if (!sorter) return data;
    
    const sorted = [...data].sort(sorter);
    return order === 'desc' ? sorted.reverse() : sorted;
  }, [sorters]);
};

// ===== PAGINATION UTILITIES =====
export const createPaginationManager = <T>() => {
  return useMemo(() => ({
    paginate: (data: T[], page: number, limit: number) => {
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      return {
        data: data.slice(startIndex, endIndex),
        totalPages: Math.ceil(data.length / limit),
        currentPage: page,
        hasNextPage: endIndex < data.length,
        hasPrevPage: page > 1
      };
    },
    
    getPageInfo: (total: number, page: number, limit: number) => ({
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      hasNextPage: page < Math.ceil(total / limit),
      hasPrevPage: page > 1,
      startIndex: (page - 1) * limit + 1,
      endIndex: Math.min(page * limit, total)
    })
  }), []);
};

// ===== DEBOUNCE UTILITIES =====
export const createDebounceManager = () => {
  return useMemo(() => ({
    debounce: <T extends (...args: any[]) => any>(
      func: T,
      delay: number
    ): T => {
      let timeoutId: NodeJS.Timeout;
      return ((...args: any[]) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
      }) as T;
    },
    
    debounceAsync: <T extends (...args: any[]) => Promise<any>>(
      func: T,
      delay: number
    ): T => {
      let timeoutId: NodeJS.Timeout;
      return ((...args: any[]) => {
        return new Promise((resolve, reject) => {
          clearTimeout(timeoutId);
          timeoutId = setTimeout(async () => {
            try {
              const result = await func(...args);
              resolve(result);
            } catch (error) {
              reject(error);
            }
          }, delay);
        });
      }) as T;
    }
  }), []);
};

// ===== CACHE UTILITIES =====
export const createCacheManager = <T>() => {
  return useMemo(() => {
    const cache = new Map<string, { data: T; timestamp: number }>();
    
    return {
      cache,
      
      set: (key: string, data: T, ttl: number = 300000) => {
        cache.set(key, {
          data,
          timestamp: Date.now() + ttl
        });
      },
      
      get: (key: string): T | null => {
        const cached = cache.get(key);
        if (!cached) return null;
        
        if (Date.now() > cached.timestamp) {
          cache.delete(key);
          return null;
        }
        
        return cached.data;
      },
      
      clear: (key?: string) => {
        if (key) {
          cache.delete(key);
        } else {
          cache.clear();
        }
      }
    };
  }, []);
};

// ===== VALIDATION UTILITIES =====
export const createValidationManager = <T>(
  validators: Record<string, (value: any) => string | null>
) => {
  return useCallback((data: T, fields: string[]): Record<string, string> => {
    const errors: Record<string, string> = {};
    
    fields.forEach(field => {
      const validator = validators[field];
      if (validator) {
        const error = validator((data as any)[field]);
        if (error) {
          errors[field] = error;
        }
      }
    });
    
    return errors;
  }, [validators]);
};

// ===== FORM UTILITIES =====
export const createFormManager = <T extends Record<string, any>>(
  initialValues: T,
  validators?: Record<keyof T, (value: any) => string | null>
) => {
  return useMemo(() => {
    const validate = (values: T): Record<keyof T, string> => {
      const errors: Record<keyof T, string> = {} as Record<keyof T, string>;
      
      if (validators) {
        Object.keys(validators).forEach(key => {
          const validator = validators[key as keyof T];
          if (validator) {
            const error = validator(values[key as keyof T]);
            if (error) {
              errors[key as keyof T] = error;
            }
          }
        });
      }
      
      return errors;
    };

    return {
      initialValues,
      validate,
      
      isFormValid: (values: T): boolean => {
        const errors = validate(values);
        return Object.keys(errors).length === 0;
      }
    };
  }, [initialValues, validators]);
};
