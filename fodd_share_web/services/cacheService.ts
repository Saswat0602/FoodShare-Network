interface CacheItem<T> {
  data: T;
  timestamp: number;
  expirationTime?: number;
}

interface CacheOptions {
  expirationTime?: number; // in milliseconds
  maxItems?: number;
}

class CacheService {
  private cache: Map<string, CacheItem<any>> = new Map();
  private defaultExpirationTime: number = 5 * 60 * 1000; // 5 minutes
  private maxItems: number = 100;

  constructor() {
    // Clean up expired items periodically
    setInterval(() => {
      this.cleanupExpiredItems();
    }, 60000); // Clean every minute
  }

  /**
   * Store data in cache
   */
  set<T>(key: string, data: T, options?: CacheOptions): void {
    try {
      const expirationTime = options?.expirationTime || this.defaultExpirationTime;
      const cacheItem: CacheItem<T> = {
        data,
        timestamp: Date.now(),
        expirationTime,
      };

      // Check if we need to remove oldest items
      if (this.cache.size >= (options?.maxItems || this.maxItems)) {
        this.removeOldestItem();
      }

      this.cache.set(key, cacheItem);

      // Also store in localStorage for persistence
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`cache_${key}`, JSON.stringify(cacheItem));
        } catch (error) {
          console.warn('Failed to store cache item in localStorage:', error);
        }
      }
    } catch (error) {
      console.error('Error setting cache item:', error);
    }
  }

  /**
   * Get data from cache
   */
  get<T>(key: string): T | null {
    try {
      let cacheItem = this.cache.get(key);

      // If not in memory, try localStorage
      if (!cacheItem && typeof window !== 'undefined') {
        try {
          const stored = localStorage.getItem(`cache_${key}`);
          if (stored) {
            cacheItem = JSON.parse(stored);
            if (cacheItem) {
              this.cache.set(key, cacheItem);
            }
          }
        } catch (error) {
          console.warn('Failed to retrieve cache item from localStorage:', error);
        }
      }

      if (!cacheItem) {
        return null;
      }

      // Check if item has expired
      if (this.isExpired(cacheItem)) {
        this.remove(key);
        return null;
      }

      return cacheItem.data as T;
    } catch (error) {
      console.error('Error getting cache item:', error);
      return null;
    }
  }

  /**
   * Check if data exists in cache and is not expired
   */
  has(key: string): boolean {
    const cacheItem = this.cache.get(key);
    if (!cacheItem) {
      return false;
    }
    
    if (this.isExpired(cacheItem)) {
      this.remove(key);
      return false;
    }
    
    return true;
  }

  /**
   * Remove item from cache
   */
  remove(key: string): void {
    this.cache.delete(key);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(`cache_${key}`);
    }
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear();
    if (typeof window !== 'undefined') {
      // Clear all cache items from localStorage
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('cache_')) {
          localStorage.removeItem(key);
        }
      });
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    size: number;
    keys: string[];
    memoryUsage: number;
  } {
    const keys = Array.from(this.cache.keys());
    let memoryUsage = 0;

    // Estimate memory usage
    this.cache.forEach((value, key) => {
      memoryUsage += JSON.stringify({ key, value }).length * 2; // Rough estimate
    });

    return {
      size: this.cache.size,
      keys,
      memoryUsage,
    };
  }

  /**
   * Get or set with a function
   */
  async getOrSet<T>(
    key: string,
    fn: () => Promise<T>,
    options?: CacheOptions
  ): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const data = await fn();
    this.set(key, data, options);
    return data;
  }

  /**
   * Invalidate cache items by pattern
   */
  invalidatePattern(pattern: string): void {
    const regex = new RegExp(pattern);
    const keysToDelete: string[] = [];

    this.cache.forEach((_, key) => {
      if (regex.test(key)) {
        keysToDelete.push(key);
      }
    });

    keysToDelete.forEach(key => this.remove(key));
  }

  /**
   * Refresh cache item
   */
  async refresh<T>(
    key: string,
    fn: () => Promise<T>,
    options?: CacheOptions
  ): Promise<T> {
    this.remove(key);
    const data = await fn();
    this.set(key, data, options);
    return data;
  }

  private isExpired(cacheItem: CacheItem<any>): boolean {
    if (!cacheItem.expirationTime) {
      return false;
    }
    return Date.now() - cacheItem.timestamp > cacheItem.expirationTime;
  }

  private removeOldestItem(): void {
    let oldestKey: string | null = null;
    let oldestTime = Date.now();

    this.cache.forEach((value, key) => {
      if (value.timestamp < oldestTime) {
        oldestTime = value.timestamp;
        oldestKey = key;
      }
    });

    if (oldestKey) {
      this.remove(oldestKey);
    }
  }

  private cleanupExpiredItems(): void {
    const keysToDelete: string[] = [];

    this.cache.forEach((value, key) => {
      if (this.isExpired(value)) {
        keysToDelete.push(key);
      }
    });

    keysToDelete.forEach(key => this.remove(key));
  }
}

// Create singleton instance
const cacheService = new CacheService();

export default cacheService;
export { CacheService };
