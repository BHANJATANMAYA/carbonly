/**
 * LRU (Least Recently Used) Cache with TTL (Time-To-Live) expiration.
 */

interface CacheEntry<V> {
  value: V;
  expiry: number; // Timestamp in ms when this entry expires
}

export class LRUCache<K, V> {
  private capacity: number;
  private cache: Map<K, CacheEntry<V>>;
  private defaultTtlMs: number;

  constructor(capacity = 50, defaultTtlMs = 5 * 60 * 1000) {
    // Default 5 minutes TTL
    this.capacity = capacity;
    this.cache = new Map();
    this.defaultTtlMs = defaultTtlMs;
  }

  public get(key: K): V | null {
    const entry = this.cache.get(key);
    if (!entry) {
      return null;
    }

    // Check expiration
    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return null;
    }

    // Refresh position (LRU behavior)
    this.cache.delete(key);
    this.cache.set(key, entry);
    return entry.value;
  }

  public set(key: K, value: V, ttlMs?: number): void {
    const ttl = ttlMs !== undefined ? ttlMs : this.defaultTtlMs;
    const expiry = Date.now() + ttl;

    // Delete if exists so we can update position
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // Evict oldest (first item in Map iterator)
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(key, { value, expiry });
  }

  public clear(): void {
    this.cache.clear();
  }

  public size(): number {
    // Clean expired items first to reflect active size
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiry) {
        this.cache.delete(key);
      }
    }
    return this.cache.size;
  }
}

// Global default caches for services
export const translationCache = new LRUCache<string, string>(100, 30 * 60 * 1000); // 30 mins
export const mapsCache = new LRUCache<string, any>(50, 60 * 60 * 1000); // 1 hour
export const vertexCache = new LRUCache<string, any>(100, 15 * 60 * 1000); // 15 mins
