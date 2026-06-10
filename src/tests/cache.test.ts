import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LRUCache } from '../utils/cache';

describe('LRU Cache with TTL', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('correctly sets and retrieves cache elements', () => {
    const cache = new LRUCache<string, string>(5);
    cache.set('key1', 'value1');
    expect(cache.get('key1')).toBe('value1');
  });

  it('evicts oldest elements when capacity is exceeded', () => {
    const cache = new LRUCache<string, string>(3);
    cache.set('k1', 'v1');
    cache.set('k2', 'v2');
    cache.set('k3', 'v3');
    
    expect(cache.size()).toBe(3);
    
    // Insert fourth item, which forces eviction of oldest item 'k1'
    cache.set('k4', 'v4');
    expect(cache.get('k1')).toBeNull();
    expect(cache.get('k2')).toBe('v2');
    expect(cache.get('k3')).toBe('v3');
    expect(cache.get('k4')).toBe('v4');
  });

  it('evicts least recently accessed element (LRU order)', () => {
    const cache = new LRUCache<string, string>(3);
    cache.set('k1', 'v1');
    cache.set('k2', 'v2');
    cache.set('k3', 'v3');

    // Access 'k1' to make it most recently used
    cache.get('k1');

    // Add 'k4', which should evict 'k2' since it's now the oldest accessed
    cache.set('k4', 'v4');
    expect(cache.get('k2')).toBeNull();
    expect(cache.get('k1')).toBe('v1');
    expect(cache.get('k3')).toBe('v3');
  });

  it('returns null and removes entry if TTL has expired', () => {
    const cache = new LRUCache<string, string>(5, 1000); // 1s default TTL
    cache.set('k1', 'v1');

    expect(cache.get('k1')).toBe('v1');

    // Fast-forward time by 1.5s
    vi.advanceTimersByTime(1500);
    
    expect(cache.get('k1')).toBeNull();
    expect(cache.size()).toBe(0);
  });
});
