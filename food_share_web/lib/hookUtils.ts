/**
 * Hook utilities to replace multiple if-else statements and complex conditionals
 * Following best practices with object-based mapping and strategy pattern
 */

// ===== CONDITIONAL LOGIC UTILITIES =====
export const createConditionalHandler = <T extends Record<string, (...args: unknown[]) => unknown>>(
  conditions: T,
  defaultHandler?: (...args: unknown[]) => unknown
) => {
  return (key: keyof T, ...args: unknown[]) => {
    const handler = conditions[key];
    if (handler && typeof handler === 'function') {
      return handler(...args);
    }
    if (defaultHandler) {
      return defaultHandler(...args);
    }
  };
};

// ===== STATUS-BASED HANDLERS =====
export const createStatusHandler = <T extends string>(
  statusHandlers: Record<T, () => unknown>,
  defaultHandler?: () => unknown
) => {
  return (status: T) => {
    const handler = statusHandlers[status];
    if (handler) {
      return handler();
    }
    if (defaultHandler) {
      return defaultHandler();
    }
  };
};

// ===== ERROR HANDLING STRATEGIES =====
export const createErrorHandler = (
  errorStrategies: Record<string, (error: { response?: { status: number }; code?: string }) => unknown>,
  defaultStrategy?: (error: { response?: { status: number }; code?: string }) => unknown
) => {
  return (error: { response?: { status: number }; code?: string }) => {
    const errorType = error.response?.status || error.code || 'UNKNOWN';
    const strategy = errorStrategies[errorType];
    
    if (strategy) {
      return strategy(error);
    }
    if (defaultStrategy) {
      return defaultStrategy(error);
    }
  };
};

// ===== LOADING STATE MANAGEMENT =====
export const createLoadingManager = (
  loadingStates: Record<string, boolean>,
  defaultState: boolean = false
) => {
  return {
    isLoading: (key: string) => loadingStates[key] ?? defaultState,
    setLoading: (key: string, loading: boolean) => {
      loadingStates[key] = loading;
    },
    isAnyLoading: () => Object.values(loadingStates).some(Boolean),
    getAllLoadingStates: () => loadingStates
  };
};

// ===== DATA TRANSFORMATION UTILITIES =====
export const createDataTransformer = <T, R>(
  transformers: Record<string, (data: T) => R>,
  defaultTransformer?: (data: T) => R
) => {
  return (type: string, data: T): R => {
    const transformer = transformers[type];
    if (transformer) {
      return transformer(data);
    }
    if (defaultTransformer) {
      return defaultTransformer(data);
    }
    return data as unknown as R;
  };
};

// ===== FILTER MANAGEMENT =====
export const createFilterManager = <T extends Record<string, unknown>>(
  filters: T,
  defaultFilters: Partial<T> = {}
) => {
  return {
    updateFilter: (key: keyof T, value: T[keyof T]) => {
      filters[key] = value;
    },
    resetFilters: () => {
      Object.assign(filters, defaultFilters);
    },
    clearFilters: () => {
      Object.keys(filters).forEach(key => {
        delete filters[key];
      });
    },
    getActiveFilters: () => {
      return Object.entries(filters).filter(([, value]) => 
        value !== undefined && value !== null && value !== ''
      );
    }
  };
};

// ===== SORT MANAGEMENT =====
export const createSortManager = <T>(
  sortOptions: Record<string, (a: T, b: T) => number>,
  defaultSort?: string
) => {
  return {
    sort: (data: T[], sortKey: string) => {
      const sorter = sortOptions[sortKey];
      if (sorter) {
        return [...data].sort(sorter);
      }
      if (defaultSort && sortOptions[defaultSort]) {
        return [...data].sort(sortOptions[defaultSort]);
      }
      return data;
    },
    getSortOptions: () => Object.keys(sortOptions)
  };
};

// ===== PAGINATION MANAGEMENT =====
export const createPaginationManager = (
  page: number = 1,
  limit: number = 10,
  total: number = 0
) => {
  return {
    currentPage: page,
    pageSize: limit,
    totalItems: total,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page < Math.ceil(total / limit),
    hasPreviousPage: page > 1,
    nextPage: () => Math.min(page + 1, Math.ceil(total / limit)),
    previousPage: () => Math.max(page - 1, 1),
    goToPage: (newPage: number) => Math.max(1, Math.min(newPage, Math.ceil(total / limit))),
    getOffset: () => (page - 1) * limit,
    getPageData: <T>(data: T[]) => {
      const start = (page - 1) * limit;
      const end = start + limit;
      return data.slice(start, end);
    }
  };
};

// ===== DEBOUNCE MANAGEMENT =====
export const createDebounceManager = <T extends (...args: unknown[]) => unknown>(
  delay: number = 300
) => {
  let timeoutId: NodeJS.Timeout | null = null;
  
  return {
    debounce: (func: T, ...args: Parameters<T>) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      
      timeoutId = setTimeout(() => {
        func(...args);
        timeoutId = null;
      }, delay);
    },
    cancel: () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    }
  };
};

// ===== CACHE MANAGEMENT =====
export const createCacheManager = <K extends string, V>(
  ttl: number = 5 * 60 * 1000 // 5 minutes default
) => {
  const cache = new Map<K, { value: V; timestamp: number; ttl: number }>();
  
  return {
    get: (key: K): V | null => {
      const item = cache.get(key);
      if (!item) return null;
      
      if (Date.now() - item.timestamp > item.ttl) {
        cache.delete(key);
        return null;
      }
      
      return item.value;
    },
    set: (key: K, value: V, customTtl?: number) => {
      cache.set(key, {
        value,
        timestamp: Date.now(),
        ttl: customTtl ?? ttl
      });
    },
    delete: (key: K) => {
      cache.delete(key);
    },
    clear: () => {
      cache.clear();
    },
    has: (key: K): boolean => {
      const item = cache.get(key);
      if (!item) return false;
      
      if (Date.now() - item.timestamp > item.ttl) {
        cache.delete(key);
        return false;
      }
      
      return true;
    },
    size: () => cache.size,
    keys: () => Array.from(cache.keys())
  };
};

// ===== VALIDATION MANAGEMENT =====
export const createValidationManager = <T extends Record<string, unknown>>(
  rules: Record<keyof T, (value: unknown) => string | null>
) => {
  return {
    validate: (data: T): Record<keyof T, string> => {
      const errors: Record<keyof T, string> = {} as Record<keyof T, string>;
      
      Object.entries(rules).forEach(([key, rule]) => {
        const error = rule(data[key as keyof T]);
        if (error) {
          errors[key as keyof T] = error;
        }
      });
      
      return errors;
    },
    validateField: (key: keyof T, value: unknown): string | null => {
      const rule = rules[key];
      return rule ? rule(value) : null;
    },
    isValid: (data: T): boolean => {
      const errors = Object.entries(rules).reduce((acc, [key, rule]) => {
        const error = rule(data[key as keyof T]);
        if (error) {
          acc[key as keyof T] = error;
        }
        return acc;
      }, {} as Record<keyof T, string>);
      return Object.values(errors).length === 0;
    }
  };
};

// ===== FORM MANAGEMENT =====
export const createFormManager = <T extends Record<string, unknown>>(
  initialData: T,
  validationRules?: Record<keyof T, (value: unknown) => string | null>
) => {
  let data = { ...initialData };
  const validationManager = validationRules ? createValidationManager(validationRules) : null;
  
  return {
    getData: () => data,
    setField: (key: keyof T, value: T[keyof T]) => {
      data[key] = value;
    },
    setData: (newData: Partial<T>) => {
      data = { ...data, ...newData };
    },
    reset: () => {
      data = { ...initialData };
    },
    validate: () => {
      return validationManager ? validationManager.validate(data) : {};
    },
    isValid: () => {
      return validationManager ? validationManager.isValid(data) : true;
    }
  };
};