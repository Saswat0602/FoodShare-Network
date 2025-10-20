import AsyncStorage from '@react-native-async-storage/async-storage';
import { logger } from './logger';

// Cache configuration
export interface CacheConfig {
  maxSize: number; // Maximum number of items in cache
  ttl: number; // Time to live in milliseconds
  namespace: string; // Namespace for cache keys
}

export const DEFAULT_CACHE_CONFIG: CacheConfig = {
  maxSize: 100,
  ttl: 5 * 60 * 1000, // 5 minutes
  namespace: 'app_cache',
};

// Cache item interface
export interface CacheItem<T = any> {
  key: string;
  data: T;
  timestamp: number;
  ttl: number;
  accessCount: number;
  lastAccessed: number;
}

// Cache statistics
export interface CacheStats {
  totalItems: number;
  hitCount: number;
  missCount: number;
  hitRate: number;
  totalSize: number;
  oldestItem: string | null;
  newestItem: string | null;
}

// Cache manager class using functional approach
export class CacheManager {
  private config: CacheConfig;
  private stats: {
    hitCount: number;
    missCount: number;
  };

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = { ...DEFAULT_CACHE_CONFIG, ...config };
    this.stats = { hitCount: 0, missCount: 0 };
  }

  // Generate cache key
  private generateKey = (key: string): string => {
    return `${this.config.namespace}:${key}`;
  };

  // Get item from cache
  get = async <T>(key: string): Promise<T | null> => {
    try {
      const cacheKey = this.generateKey(key);
      const itemString = await AsyncStorage.getItem(cacheKey);
      
      if (!itemString) {
        this.stats.missCount++;
        return null;
      }

      const item: CacheItem<T> = JSON.parse(itemString);
      
      // Check if item is expired
      if (Date.now() > item.timestamp + item.ttl) {
        await this.delete(key);
        this.stats.missCount++;
        return null;
      }

      // Update access statistics
      item.accessCount++;
      item.lastAccessed = Date.now();
      await AsyncStorage.setItem(cacheKey, JSON.stringify(item));
      
      this.stats.hitCount++;
      return item.data;
    } catch (error) {
      logger.error('Cache get error:', error);
      this.stats.missCount++;
      return null;
    }
  };

  // Set item in cache
  set = async <T>(key: string, data: T, ttl?: number): Promise<void> => {
    try {
      const cacheKey = this.generateKey(key);
      const item: CacheItem<T> = {
        key,
        data,
        timestamp: Date.now(),
        ttl: ttl || this.config.ttl,
        accessCount: 0,
        lastAccessed: Date.now(),
      };

      await AsyncStorage.setItem(cacheKey, JSON.stringify(item));
      
      // Check cache size and evict if necessary
      await this.evictIfNeeded();
    } catch (error) {
      logger.error('Cache set error:', error);
    }
  };

  // Delete item from cache
  delete = async (key: string): Promise<void> => {
    try {
      const cacheKey = this.generateKey(key);
      await AsyncStorage.removeItem(cacheKey);
    } catch (error) {
      logger.error('Cache delete error:', error);
    }
  };

  // Clear all cache
  clear = async (): Promise<void> => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith(this.config.namespace));
      await AsyncStorage.multiRemove(cacheKeys);
      this.stats = { hitCount: 0, missCount: 0 };
    } catch (error) {
      logger.error('Cache clear error:', error);
    }
  };

  // Get cache statistics
  getStats = async (): Promise<CacheStats> => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith(this.config.namespace));
      
      let oldestItem: string | null = null;
      let newestItem: string | null = null;
      let totalSize = 0;

      for (const key of cacheKeys) {
        const itemString = await AsyncStorage.getItem(key);
        if (itemString) {
          const item: CacheItem = JSON.parse(itemString);
          totalSize += JSON.stringify(item).length;
          
          if (!oldestItem || item.timestamp < JSON.parse(await AsyncStorage.getItem(oldestItem) || '{}').timestamp) {
            oldestItem = key;
          }
          if (!newestItem || item.timestamp > JSON.parse(await AsyncStorage.getItem(newestItem) || '{}').timestamp) {
            newestItem = key;
          }
        }
      }

      const totalItems = cacheKeys.length;
      const hitRate = this.stats.hitCount + this.stats.missCount > 0 
        ? this.stats.hitCount / (this.stats.hitCount + this.stats.missCount) 
        : 0;

      return {
        totalItems,
        hitCount: this.stats.hitCount,
        missCount: this.stats.missCount,
        hitRate,
        totalSize,
        oldestItem,
        newestItem,
      };
    } catch (error) {
      logger.error('Cache stats error:', error);
      return {
        totalItems: 0,
        hitCount: 0,
        missCount: 0,
        hitRate: 0,
        totalSize: 0,
        oldestItem: null,
        newestItem: null,
      };
    }
  };

  // Evict least recently used items if cache is full
  private evictIfNeeded = async (): Promise<void> => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith(this.config.namespace));
      
      if (cacheKeys.length <= this.config.maxSize) {
        return;
      }

      // Get all cache items with their access information
      const items: Array<{ key: string; item: CacheItem }> = [];
      for (const key of cacheKeys) {
        const itemString = await AsyncStorage.getItem(key);
        if (itemString) {
          const item: CacheItem = JSON.parse(itemString);
          items.push({ key, item });
        }
      }

      // Sort by last accessed time (LRU)
      items.sort((a, b) => a.item.lastAccessed - b.item.lastAccessed);

      // Remove oldest items
      const itemsToRemove = items.slice(0, items.length - this.config.maxSize);
      const keysToRemove = itemsToRemove.map(item => item.key);
      
      await AsyncStorage.multiRemove(keysToRemove);
    } catch (error) {
      logger.error('Cache eviction error:', error);
    }
  };

  // Clean expired items
  cleanup = async (): Promise<void> => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith(this.config.namespace));
      const now = Date.now();
      const keysToRemove: string[] = [];

      for (const key of cacheKeys) {
        const itemString = await AsyncStorage.getItem(key);
        if (itemString) {
          const item: CacheItem = JSON.parse(itemString);
          if (now > item.timestamp + item.ttl) {
            keysToRemove.push(key);
          }
        }
      }

      if (keysToRemove.length > 0) {
        await AsyncStorage.multiRemove(keysToRemove);
      }
    } catch (error) {
      logger.error('Cache cleanup error:', error);
    }
  };
}

// Create default cache instance
export const defaultCache = new CacheManager();

// Utility functions for common caching patterns
export const cacheApiResponse = async <T>(
  key: string,
  apiCall: () => Promise<T>,
  ttl?: number
): Promise<T> => {
  // Try to get from cache first
  const cached = await defaultCache.get<T>(key);
  if (cached !== null) {
    return cached;
  }

  // If not in cache, make API call
  const data = await apiCall();
  
  // Store in cache
  await defaultCache.set(key, data, ttl);
  
  return data;
};

export const cacheWithInvalidation = async <T>(
  key: string,
  apiCall: () => Promise<T>,
  invalidateKeys: string[] = [],
  ttl?: number
): Promise<T> => {
  const data = await cacheApiResponse(key, apiCall, ttl);
  
  // Invalidate related cache keys
  for (const invalidateKey of invalidateKeys) {
    await defaultCache.delete(invalidateKey);
  }
  
  return data;
};

// Cache decorator for functions
export const withCache = <T extends (...args: any[]) => Promise<any>>(
  fn: T,
  keyGenerator: (...args: Parameters<T>) => string,
  ttl?: number
) => {
  return async (...args: Parameters<T>): Promise<ReturnType<T>> => {
    const key = keyGenerator(...args);
    return cacheApiResponse(key, () => fn(...args), ttl);
  };
};

// Cache patterns for different data types
export const cachePatterns = {
  // Cache user data
  user: (userId: string) => `user:${userId}`,
  
  // Cache donation data
  donation: (donationId: string) => `donation:${donationId}`,
  donations: (filters: string) => `donations:${filters}`,
  
  // Cache claim data
  claim: (claimId: string) => `claim:${claimId}`,
  claims: (filters: string) => `claims:${filters}`,
  
  // Cache gamification data
  achievements: (userId: string) => `achievements:${userId}`,
  badges: (userId: string) => `badges:${userId}`,
  leaderboard: () => 'leaderboard',
  
  // Cache matching data
  matches: (filters: string) => `matches:${filters}`,
  preferences: (userId: string) => `preferences:${userId}`,
  
  // Cache analytics data
  analytics: (type: string, filters: string) => `analytics:${type}:${filters}`,
};

// Cache TTL constants
export const CACHE_TTL = {
  SHORT: 1 * 60 * 1000, // 1 minute
  MEDIUM: 5 * 60 * 1000, // 5 minutes
  LONG: 15 * 60 * 1000, // 15 minutes
  VERY_LONG: 60 * 60 * 1000, // 1 hour
  STATIC: 24 * 60 * 60 * 1000, // 24 hours
};
