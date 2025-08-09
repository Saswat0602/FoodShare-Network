export interface CacheItem<T = unknown> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
  key: string;
}

export interface CacheConfig {
  defaultTTL: number; // Default time to live in milliseconds
  maxSize: number; // Maximum number of items in cache
  enableLocalStorage: boolean; // Whether to persist to localStorage
  localStoragePrefix: string; // Prefix for localStorage keys
}

const defaultConfig: CacheConfig = {
  defaultTTL: 5 * 60 * 1000, // 5 minutes
  maxSize: 100,
  enableLocalStorage: true,
  localStoragePrefix: 'foodshare_cache_',
};

export class CacheManager {
  private cache = new Map<string, CacheItem>();
  private config: CacheConfig;

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.loadFromLocalStorage();
  }

  // Set a value in cache
  set<T>(key: string, data: T, ttl?: number): void {
    const item: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.config.defaultTTL,
      key,
    };

    // Remove oldest items if cache is full
    if (this.cache.size >= this.config.maxSize) {
      this.evictOldest();
    }

    this.cache.set(key, item);
    
    if (this.config.enableLocalStorage) {
      this.saveToLocalStorage(key, item);
    }
  }

  // Get a value from cache
  get<T>(key: string): T | null {
    const item = this.cache.get(key) as CacheItem<T> | undefined;
    
    if (!item) {
      return null;
    }

    // Check if item has expired
    if (this.isExpired(item)) {
      this.delete(key);
      return null;
    }

    return item.data;
  }

  // Check if a key exists and is not expired
  has(key: string): boolean {
    const item = this.cache.get(key);
    if (!item) {
      return false;
    }
    
    if (this.isExpired(item)) {
      this.delete(key);
      return false;
    }
    
    return true;
  }

  // Delete a key from cache
  delete(key: string): boolean {
    const deleted = this.cache.delete(key);
    
    if (this.config.enableLocalStorage) {
      localStorage.removeItem(this.config.localStoragePrefix + key);
    }
    
    return deleted;
  }

  // Clear all cache
  clear(): void {
    this.cache.clear();
    
    if (this.config.enableLocalStorage) {
      this.clearLocalStorage();
    }
  }

  // Get cache statistics
  getStats() {
    // const now = Date.now();
    let expiredCount = 0;
    let validCount = 0;

    for (const item of this.cache.values()) {
      if (this.isExpired(item)) {
        expiredCount++;
      } else {
        validCount++;
      }
    }

    return {
      total: this.cache.size,
      valid: validCount,
      expired: expiredCount,
      maxSize: this.config.maxSize,
    };
  }

  // Clean up expired items
  cleanup(): number {
    let cleanedCount = 0;
    const keysToDelete: string[] = [];

    for (const [key, item] of this.cache.entries()) {
      if (this.isExpired(item)) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => {
      this.delete(key);
      cleanedCount++;
    });

    return cleanedCount;
  }

  // Get all valid keys
  keys(): string[] {
    const validKeys: string[] = [];
    
    for (const [key, item] of this.cache.entries()) {
      if (!this.isExpired(item)) {
        validKeys.push(key);
      }
    }
    
    return validKeys;
  }

  // Get or set with automatic fallback
  async getOrSet<T>(
    key: string,
    fallback: () => Promise<T>,
    ttl?: number
  ): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const data = await fallback();
    this.set(key, data, ttl);
    return data;
  }

  // Invalidate cache by pattern
  invalidatePattern(pattern: string | RegExp): number {
    let invalidatedCount = 0;
    const keysToDelete: string[] = [];

    for (const key of this.cache.keys()) {
      if (typeof pattern === 'string') {
        if (key.includes(pattern)) {
          keysToDelete.push(key);
        }
      } else {
        if (pattern.test(key)) {
          keysToDelete.push(key);
        }
      }
    }

    keysToDelete.forEach(key => {
      this.delete(key);
      invalidatedCount++;
    });

    return invalidatedCount;
  }

  // Private methods
  private isExpired(item: CacheItem): boolean {
    return Date.now() - item.timestamp > item.ttl;
  }

  private evictOldest(): void {
    let oldestKey: string | null = null;
    let oldestTime = Date.now();

    for (const [key, item] of this.cache.entries()) {
      if (item.timestamp < oldestTime) {
        oldestTime = item.timestamp;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.delete(oldestKey);
    }
  }

  private saveToLocalStorage(key: string, item: CacheItem): void {
    try {
      const storageKey = this.config.localStoragePrefix + key;
      localStorage.setItem(storageKey, JSON.stringify(item));
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }
  }

  private loadFromLocalStorage(): void {
    if (!this.config.enableLocalStorage) {
      return;
    }

    try {
      const prefix = this.config.localStoragePrefix;
      const keys = Object.keys(localStorage).filter(key => 
        key.startsWith(prefix)
      );

      for (const storageKey of keys) {
        const cacheKey = storageKey.replace(prefix, '');
        const itemData = localStorage.getItem(storageKey);
        
        if (itemData) {
          const item: CacheItem = JSON.parse(itemData);
          
          // Only load if not expired
          if (!this.isExpired(item)) {
            this.cache.set(cacheKey, item);
          } else {
            localStorage.removeItem(storageKey);
          }
        }
      }
    } catch (error) {
      console.warn('Failed to load from localStorage:', error);
    }
  }

  private clearLocalStorage(): void {
    try {
      const prefix = this.config.localStoragePrefix;
      const keys = Object.keys(localStorage).filter(key => 
        key.startsWith(prefix)
      );
      
      keys.forEach(key => localStorage.removeItem(key));
    } catch (error) {
      console.warn('Failed to clear localStorage:', error);
    }
  }
}

// Global cache manager instance
export const cacheManager = new CacheManager();

// Utility functions
export function createCacheKey(...parts: string[]): string {
  return parts.join(':');
}

export function createApiCacheKey(endpoint: string, params?: Record<string, unknown>): string {
  const baseKey = `api:${endpoint}`;
  if (!params) {
    return baseKey;
  }
  
  const paramString = Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${JSON.stringify(value)}`)
    .join('&');
    
  return `${baseKey}:${paramString}`;
}

// Hook for React components
export function useCache() {
  const get = <T>(key: string): T | null => {
    return cacheManager.get<T>(key);
  };

  const set = <T>(key: string, data: T, ttl?: number): void => {
    cacheManager.set(key, data, ttl);
  };

  const has = (key: string): boolean => {
    return cacheManager.has(key);
  };

  const remove = (key: string): boolean => {
    return cacheManager.delete(key);
  };

  const getOrSet = async <T>(
    key: string,
    fallback: () => Promise<T>,
    ttl?: number
  ): Promise<T> => {
    return cacheManager.getOrSet(key, fallback, ttl);
  };

  const invalidatePattern = (pattern: string | RegExp): number => {
    return cacheManager.invalidatePattern(pattern);
  };

  const cleanup = (): number => {
    return cacheManager.cleanup();
  };

  const getStats = () => {
    return cacheManager.getStats();
  };

  return {
    get,
    set,
    has,
    remove,
    getOrSet,
    invalidatePattern,
    cleanup,
    getStats,
  };
}
