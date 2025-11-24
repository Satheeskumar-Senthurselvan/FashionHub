/**
 * In-Memory Cache Utility
 * For handling high-concurrency scenarios
 * 
 * Note: For production with multiple servers, use Redis instead
 */

class Cache {
  constructor() {
    this.cache = new Map();
    this.ttl = new Map(); // Time-to-live tracking
    this.maxSize = 1000; // Maximum number of cached items
    this.defaultTTL = 300000; // 5 minutes default TTL
  }

  /**
   * Set a value in cache
   */
  set(key, value, ttl = this.defaultTTL) {
    // If cache is full, remove oldest entry
    if (this.cache.size >= this.maxSize && !this.cache.has(key)) {
      const firstKey = this.cache.keys().next().value;
      this.delete(firstKey);
    }

    this.cache.set(key, value);
    this.ttl.set(key, Date.now() + ttl);

    return true;
  }

  /**
   * Get a value from cache
   */
  get(key) {
    // Check if expired
    if (this.ttl.has(key) && this.ttl.get(key) < Date.now()) {
      this.delete(key);
      return null;
    }

    return this.cache.get(key) || null;
  }

  /**
   * Delete a key from cache
   */
  delete(key) {
    this.cache.delete(key);
    this.ttl.delete(key);
    return true;
  }

  /**
   * Clear all cache
   */
  clear() {
    this.cache.clear();
    this.ttl.clear();
  }

  /**
   * Check if key exists
   */
  has(key) {
    if (this.ttl.has(key) && this.ttl.get(key) < Date.now()) {
      this.delete(key);
      return false;
    }
    return this.cache.has(key);
  }

  /**
   * Get cache statistics
   */
  getStats() {
    // Clean expired entries
    this.cleanExpired();

    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      keys: Array.from(this.cache.keys()),
    };
  }

  /**
   * Clean expired entries
   */
  cleanExpired() {
    const now = Date.now();
    for (const [key, expiry] of this.ttl.entries()) {
      if (expiry < now) {
        this.delete(key);
      }
    }
  }

  /**
   * Generate cache key from object
   */
  generateKey(prefix, params) {
    const sortedParams = Object.keys(params)
      .sort()
      .map(key => `${key}:${params[key]}`)
      .join('|');
    return `${prefix}:${sortedParams}`;
  }
}

// Singleton instance
const cache = new Cache();

// Clean expired entries every minute
setInterval(() => {
  cache.cleanExpired();
}, 60000);

/**
 * Cache middleware for Express routes
 */
const cacheMiddleware = (duration = 300000) => {
  return (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Use full URL path for cache key to ensure proper invalidation
    const fullPath = req.originalUrl || req.path;
    const key = cache.generateKey(fullPath, {
      ...req.query,
      ...req.params,
    });

    const cached = cache.get(key);
    if (cached) {
      return res.json(cached);
    }

    // Store original json method
    const originalJson = res.json.bind(res);
    
    // Override json method to cache response
    res.json = function(data) {
      cache.set(key, data, duration);
      return originalJson(data);
    };

    next();
  };
};

/**
 * Invalidate cache by pattern
 */
const invalidateCache = (pattern) => {
  const stats = cache.getStats();
  let invalidated = 0;
  
  for (const key of stats.keys) {
    if (key.includes(pattern)) {
      cache.delete(key);
      invalidated++;
    }
  }
  
  return invalidated;
};

module.exports = {
  cache,
  cacheMiddleware,
  invalidateCache,
};

