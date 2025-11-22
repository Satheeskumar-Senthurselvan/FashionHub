# Scalability & Concurrency Guide

## 🚀 Handling Multiple Concurrent Users

This guide explains how the FASHIONHUB platform is optimized to handle multiple concurrent users smoothly.

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Database Optimization](#database-optimization)
3. [Connection Pooling](#connection-pooling)
4. [Caching Strategy](#caching-strategy)
5. [Query Optimization](#query-optimization)
6. [Indexing Strategy](#indexing-strategy)
7. [Performance Monitoring](#performance-monitoring)
8. [Scaling Strategies](#scaling-strategies)
9. [Best Practices](#best-practices)

---

## Overview

The platform is designed to handle high concurrency through:

- ✅ **Connection Pooling**: Efficient database connection management
- ✅ **Database Indexes**: Fast query execution
- ✅ **Caching Layer**: Reduced database load
- ✅ **Query Optimization**: Lean queries, field selection
- ✅ **Rate Limiting**: Prevents overload
- ✅ **Async Operations**: Non-blocking I/O

---

## Database Optimization

### Connection Pooling

**Location:** `apps/api/config/database.js`

**Configuration:**
```javascript
{
  maxPoolSize: 50,        // Maximum connections
  minPoolSize: 5,         // Minimum connections maintained
  maxIdleTimeMS: 30000,   // Close idle connections after 30s
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
}
```

**Benefits:**
- Reuses connections instead of creating new ones
- Manages connection lifecycle automatically
- Handles connection failures gracefully
- Optimizes for concurrent requests

### Connection Monitoring

**Health Check Endpoint:**
```
GET /health
```

Returns:
- Database connection status
- Connection pool statistics
- Memory usage
- Server uptime

---

## Caching Strategy

### In-Memory Cache

**Location:** `apps/api/utils/cache.js`

**Features:**
- TTL (Time-To-Live) support
- Automatic expiration
- Size limits (1000 items max)
- Pattern-based invalidation

**Usage:**
```javascript
const { cache, cacheMiddleware, invalidateCache } = require('../utils/cache');

// Cache middleware (5 minutes TTL)
router.get('/products', cacheMiddleware(300000), handler);

// Manual caching
cache.set('key', data, 300000); // 5 minutes
const data = cache.get('key');

// Invalidate cache
invalidateCache('/api/products');
```

### Cache Strategy

**Cached Endpoints:**
- Product listings: 5 minutes
- Product details: 10 minutes
- Category listings: 5 minutes

**Cache Invalidation:**
- Automatic on product create/update/delete
- Manual invalidation available
- Pattern-based clearing

### Production Recommendation: Redis

For production with multiple servers, use Redis:

```javascript
// Install: npm install redis
const redis = require('redis');
const client = redis.createClient({
  url: process.env.REDIS_URL
});
```

**Benefits:**
- Shared cache across servers
- Persistence
- Better performance
- Advanced features (pub/sub, etc.)

---

## Query Optimization

### Lean Queries

Use `.lean()` to return plain JavaScript objects instead of Mongoose documents:

```javascript
// Before (slower)
const products = await Product.find(query);

// After (faster)
const products = await Product.find(query).lean();
```

**Benefits:**
- 2-3x faster execution
- Lower memory usage
- No Mongoose overhead

### Field Selection

Use `.select()` to fetch only needed fields:

```javascript
// Before (fetches all fields)
const product = await Product.findById(id);

// After (fetches only needed fields)
const product = await Product.findById(id)
  .select('name price images category')
  .lean();
```

**Benefits:**
- Reduced data transfer
- Faster queries
- Lower memory usage

### Populate Optimization

Limit populated fields:

```javascript
// Before
.populate('category')

// After
.populate('category', 'name slug')
```

---

## Indexing Strategy

### Product Indexes

**Location:** `apps/api/models/Product.js`

**Indexes:**
- `slug`: Unique index for fast lookups
- `category + status`: Compound index for filtering
- `status + featured`: Featured products
- `status + bestSeller`: Best sellers
- `status + newArrival`: New arrivals
- `createdAt`: Date sorting
- `price`: Price sorting
- `variants.stock`: Stock queries

**Text Search:**
- `name + description + tags`: Full-text search

### User Indexes

**Location:** `apps/api/models/User.js`

**Indexes:**
- `email`: Unique index
- `role`: Role-based queries
- `createdAt`: Registration date sorting

### Order Indexes

**Location:** `apps/api/models/Order.js`

**Indexes:**
- `user + createdAt`: User orders by date
- `orderNumber`: Unique order lookup
- `orderStatus + createdAt`: Orders by status
- `paymentStatus`: Payment queries
- `user + orderStatus`: User orders by status

### Index Best Practices

1. **Index frequently queried fields**
2. **Use compound indexes for multi-field queries**
3. **Monitor index usage**
4. **Remove unused indexes**
5. **Consider index size vs. query speed**

---

## Performance Monitoring

### Health Check

**Endpoint:** `GET /health`

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600,
  "database": {
    "status": "healthy",
    "state": "connected",
    "host": "localhost",
    "name": "clothing-shop"
  },
  "memory": {
    "used": 50,
    "total": 100,
    "rss": 150
  }
}
```

### Connection Statistics

```javascript
const { getConnectionStats } = require('./config/database');
const stats = getConnectionStats();
```

**Returns:**
- Connection state
- Host and database name
- Number of collections
- Ready state

---

## Scaling Strategies

### Vertical Scaling

**Increase server resources:**
- More CPU cores
- More RAM
- Faster storage (SSD)

**MongoDB:**
- Increase connection pool size
- Add more RAM for indexes
- Use faster storage

### Horizontal Scaling

**Multiple API Servers:**
1. Use load balancer (nginx, AWS ALB)
2. Share session store (Redis)
3. Shared cache (Redis)
4. Database replication

**MongoDB Replica Set:**
- Primary for writes
- Secondaries for reads
- Automatic failover

### Database Scaling

**Read Replicas:**
```javascript
// Read from secondary
readPreference: 'secondaryPreferred'
```

**Sharding:**
- For very large datasets
- Distribute data across servers
- Requires careful planning

---

## Best Practices

### 1. Use Connection Pooling

✅ **DO:**
```javascript
// Connection pool handles everything
await mongoose.connect(uri, connectionOptions);
```

❌ **DON'T:**
```javascript
// Creating new connections for each request
const conn = await mongoose.createConnection(uri);
```

### 2. Optimize Queries

✅ **DO:**
```javascript
const products = await Product.find(query)
  .select('name price images')
  .lean()
  .limit(20);
```

❌ **DON'T:**
```javascript
const products = await Product.find(query); // Fetches all fields
```

### 3. Use Indexes

✅ **DO:**
- Index frequently queried fields
- Use compound indexes for multi-field queries

❌ **DON'T:**
- Over-index (slows writes)
- Index rarely queried fields

### 4. Implement Caching

✅ **DO:**
- Cache frequently accessed data
- Set appropriate TTL
- Invalidate on updates

❌ **DON'T:**
- Cache user-specific data too long
- Cache without TTL

### 5. Monitor Performance

✅ **DO:**
- Monitor connection pool usage
- Track query performance
- Monitor memory usage
- Set up alerts

### 6. Handle Errors Gracefully

✅ **DO:**
```javascript
try {
  const result = await query();
} catch (error) {
  // Log error
  // Return appropriate response
  // Don't crash the server
}
```

### 7. Use Async/Await

✅ **DO:**
```javascript
const products = await Product.find(query);
```

❌ **DON'T:**
```javascript
Product.find(query).then(products => {
  // Nested callbacks
});
```

---

## Performance Benchmarks

### Expected Performance

**Single Server:**
- 100-500 concurrent users
- 1000-5000 requests/minute
- <100ms average response time

**With Caching:**
- 2-3x improvement
- Reduced database load
- Faster response times

**With Indexes:**
- 10-100x faster queries
- Especially for filtered searches

---

## Monitoring Tools

### Recommended Tools

1. **Application Monitoring:**
   - PM2 (process manager)
   - New Relic
   - Datadog

2. **Database Monitoring:**
   - MongoDB Atlas Monitoring
   - MongoDB Compass
   - mongostat

3. **Performance Testing:**
   - Apache Bench (ab)
   - Artillery
   - k6

### Example: Load Testing

```bash
# Install artillery
npm install -g artillery

# Run test
artillery quick --count 100 --num 50 http://localhost:5001/api/products
```

---

## Troubleshooting

### High Connection Usage

**Symptoms:**
- Slow queries
- Connection errors
- Timeouts

**Solutions:**
1. Increase `maxPoolSize`
2. Reduce connection timeout
3. Check for connection leaks
4. Optimize queries

### Slow Queries

**Symptoms:**
- High response times
- Database CPU high

**Solutions:**
1. Add indexes
2. Optimize queries (lean, select)
3. Use caching
4. Check query patterns

### Memory Issues

**Symptoms:**
- High memory usage
- Server crashes

**Solutions:**
1. Use `.lean()` in queries
2. Limit result sets
3. Implement pagination
4. Monitor memory usage

---

## Production Checklist

- [ ] Connection pooling configured
- [ ] Database indexes created
- [ ] Caching implemented
- [ ] Queries optimized (lean, select)
- [ ] Health check endpoint working
- [ ] Monitoring set up
- [ ] Error handling in place
- [ ] Load testing completed
- [ ] Performance benchmarks met
- [ ] Scaling plan ready

---

## Quick Reference

### Connection Pool Settings

```javascript
maxPoolSize: 50        // Adjust based on server capacity
minPoolSize: 5         // Keep connections warm
maxIdleTimeMS: 30000   // Close idle connections
```

### Cache TTL Recommendations

- Product listings: 5 minutes
- Product details: 10 minutes
- User data: 1 minute (or no cache)
- Static data: 1 hour

### Query Optimization Checklist

- [ ] Use `.lean()` for read-only queries
- [ ] Use `.select()` to limit fields
- [ ] Limit results with `.limit()`
- [ ] Use indexes for filtered queries
- [ ] Populate only needed fields

---

## Conclusion

The platform is optimized to handle multiple concurrent users through:

1. **Efficient connection management** (pooling)
2. **Fast queries** (indexes, optimization)
3. **Reduced load** (caching)
4. **Proper monitoring** (health checks)

For production with high traffic:
- Use Redis for caching
- Set up load balancing
- Monitor performance
- Scale horizontally as needed

---

**Last Updated:** 2024
**Version:** 1.0

