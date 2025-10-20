import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { logger } from '../utils/logger';

interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

interface CacheConfig {
  ttl: number; // Time to live in milliseconds
  key: string;
}

class CacheService {
  private static instance: CacheService;
  private cache: Map<string, CacheItem<any>> = new Map();

  static getInstance(): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService();
    }
    return CacheService.instance;
  }

  /**
   * Set data in cache
   */
  async set<T>(key: string, data: T, ttl: number = 5 * 60 * 1000): Promise<void> {
    const cacheItem: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttl,
    };

    // Store in memory cache
    this.cache.set(key, cacheItem);

    // Store in persistent storage
    try {
      await AsyncStorage.setItem(key, JSON.stringify(cacheItem));
    } catch (error) {
      logger.error('Error storing cache item:', error);
    }
  }

  /**
   * Get data from cache
   */
  async get<T>(key: string): Promise<T | null> {
    // Check memory cache first
    const memoryItem = this.cache.get(key);
    if (memoryItem && !this.isExpired(memoryItem)) {
      return memoryItem.data;
    }

    // Check persistent storage
    try {
      const storedItem = await AsyncStorage.getItem(key);
      if (storedItem) {
        const cacheItem: CacheItem<T> = JSON.parse(storedItem);
        
        if (!this.isExpired(cacheItem)) {
          // Update memory cache
          this.cache.set(key, cacheItem);
          return cacheItem.data;
        } else {
          // Remove expired item
          await this.remove(key);
        }
      }
    } catch (error) {
      logger.error('Error retrieving cache item:', error);
    }

    return null;
  }

  /**
   * Remove item from cache
   */
  async remove(key: string): Promise<void> {
    // Remove from memory cache
    this.cache.delete(key);

    // Remove from persistent storage
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      logger.error('Error removing cache item:', error);
    }
  }

  /**
   * Clear all cache
   */
  async clear(): Promise<void> {
    // Clear memory cache
    this.cache.clear();

    // Clear persistent storage
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('cache_'));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      logger.error('Error clearing cache:', error);
    }
  }

  /**
   * Check if item is expired
   */
  private isExpired(item: CacheItem<any>): boolean {
    return Date.now() > item.expiresAt;
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<{
    memorySize: number;
    persistentSize: number;
    expiredItems: number;
  }> {
    const memorySize = this.cache.size;
    let persistentSize = 0;
    let expiredItems = 0;

    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('cache_'));
      persistentSize = cacheKeys.length;

      // Count expired items
      for (const key of cacheKeys) {
        const storedItem = await AsyncStorage.getItem(key);
        if (storedItem) {
          const cacheItem: CacheItem<any> = JSON.parse(storedItem);
          if (this.isExpired(cacheItem)) {
            expiredItems++;
          }
        }
      }
    } catch (error) {
      logger.error('Error getting cache stats:', error);
    }

    return {
      memorySize,
      persistentSize,
      expiredItems,
    };
  }

  /**
   * Clean expired items
   */
  async cleanExpired(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('cache_'));
      const expiredKeys: string[] = [];

      for (const key of cacheKeys) {
        const storedItem = await AsyncStorage.getItem(key);
        if (storedItem) {
          const cacheItem: CacheItem<any> = JSON.parse(storedItem);
          if (this.isExpired(cacheItem)) {
            expiredKeys.push(key);
          }
        }
      }

      if (expiredKeys.length > 0) {
        await AsyncStorage.multiRemove(expiredKeys);
        logger.debug(`Cleaned ${expiredKeys.length} expired cache items`);
      }
    } catch (error) {
      logger.error('Error cleaning expired cache items:', error);
    }
  }

  /**
   * Check if network is available
   */
  async isNetworkAvailable(): Promise<boolean> {
    try {
      const state = await NetInfo.fetch();
      return !!(state.isConnected && state.isInternetReachable);
    } catch (error) {
      logger.warn('Error checking network status:', error);
      // Default to offline if we can't check network status
      return false;
    }
  }

  /**
   * Cache with network awareness
   */
  async getWithNetworkFallback<T>(
    key: string,
    fetchFunction: () => Promise<T>,
    ttl: number = 5 * 60 * 1000
  ): Promise<T> {
    const isOnline = await this.isNetworkAvailable();

    if (isOnline) {
      try {
        // Try to fetch fresh data
        const freshData = await fetchFunction();
        await this.set(key, freshData, ttl);
        return freshData;
      } catch (error) {
        logger.warn('Failed to fetch fresh data, falling back to cache:', error);
      }
    }

    // Fall back to cached data
    const cachedData = await this.get<T>(key);
    if (cachedData !== null) {
      return cachedData;
    }

    // If no cached data and offline, throw error
    if (!isOnline) {
      throw new Error('No cached data available and network is offline');
    }

    // If online but no cache, try fetch again
    try {
      const freshData = await fetchFunction();
      await this.set(key, freshData, ttl);
      return freshData;
    } catch (error) {
      logger.error('Failed to fetch data when no cache available:', error);
      throw new Error('Unable to fetch data and no cached version available');
    }
  }
}

export default CacheService.getInstance(); 