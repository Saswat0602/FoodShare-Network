// Cache utility for API responses
export const cacheManager = {
  get: (key: string) => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem(key);
      return cached ? JSON.parse(cached) : null;
    }
    return null;
  },
  
  set: (key: string, data: unknown, ttl?: number) => {
    if (typeof window !== 'undefined') {
      const item = {
        data,
        timestamp: Date.now(),
        ttl: ttl || 0
      };
      localStorage.setItem(key, JSON.stringify(item));
    }
  },
  
  delete: (key: string) => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(key);
    }
  },

  getOrSet: async <T>(key: string, fetchFn: () => Promise<T>, ttl?: number): Promise<T> => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem(key);
      if (cached) {
        const item = JSON.parse(cached);
        const isExpired = item.ttl > 0 && (Date.now() - item.timestamp) > item.ttl;
        if (!isExpired) {
          return item.data;
        }
      }
    }
    
    const data = await fetchFn();
    cacheManager.set(key, data, ttl);
    return data;
  },

  invalidatePattern: (pattern: string | RegExp) => {
    if (typeof window !== 'undefined') {
      const keys = Object.keys(localStorage);
      const patternRegex = typeof pattern === 'string' ? new RegExp(pattern) : pattern;
      
      keys.forEach(key => {
        if (patternRegex.test(key)) {
          localStorage.removeItem(key);
        }
      });
    }
  },

  clear: () => {
    if (typeof window !== 'undefined') {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('api_')) {
          localStorage.removeItem(key);
        }
      });
    }
  }
};

export const createApiCacheKey = (endpoint: string, params?: Record<string, unknown>) => {
  return `api_${endpoint}_${JSON.stringify(params || {})}`;
};