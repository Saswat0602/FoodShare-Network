// Cache configuration
export interface CacheConfig {
  maxSize: number; // Maximum number of items in cache
  ttl: number; // Time to live in milliseconds
  namespace: string; // Namespace for cache keys
}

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
