# API Endpoints Guide - FashionHub

## ✅ Your API is Live!

**API URL:** `https://clothing-shopapi-production.up.railway.app`

**Health Check:** ✅ Working
- URL: `https://clothing-shopapi-production.up.railway.app/health`
- Status: Healthy
- Database: Connected
- Uptime: Running successfully

---

## 🔍 Why Root Path Returns 404

The root path `/` returns `{"error":"Route not found"}` because:

1. ✅ **This is expected behavior** - Your API doesn't have a root route
2. ✅ **All API routes are under `/api/*`** - This is the correct structure
3. ✅ **The 404 handler is working** - This confirms your error handling works

---

## 📋 Available API Endpoints

### Base URL
```
https://clothing-shopapi-production.up.railway.app
```

### Health Check
```
GET /health
```
**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-30T19:00:29.744Z",
  "uptime": 1745.336735821,
  "database": {
    "status": "healthy",
    "state": "connected",
    "readyState": 1,
    "host": "cluster1-shard-00-02.a1nbh.mongodb.net",
    "name": "test",
    "collections": 12
  },
  "memory": {
    "used": 27,
    "total": 35,
    "rss": 100
  }
}
```

### API Routes (All under `/api/*`)

#### Products
```
GET    /api/products           - Get all products
GET    /api/products/:id      - Get single product
POST   /api/products          - Create product (admin)
PUT    /api/products/:id      - Update product (admin)
DELETE /api/products/:id      - Delete product (admin)
```

#### Categories
```
GET    /api/categories         - Get all categories
GET    /api/categories/:id    - Get single category
POST   /api/categories        - Create category (admin)
PUT    /api/categories/:id    - Update category (admin)
DELETE /api/categories/:id    - Delete category (admin)
```

#### Orders
```
GET    /api/orders            - Get user orders
GET    /api/orders/:id          - Get single order
POST   /api/orders              - Create order
PUT    /api/orders/:id          - Update order (admin)
```

#### Auth
```
POST   /api/auth/register       - Register user
POST   /api/auth/login          - Login user
GET    /api/auth/me             - Get current user
GET    /api/auth/google         - Google OAuth login
GET    /api/auth/google/callback - Google OAuth callback
```

#### Reviews
```
GET    /api/reviews             - Get reviews
POST   /api/reviews             - Create review
PUT    /api/reviews/:id         - Update review
DELETE /api/reviews/:id         - Delete review
```

#### Blog
```
GET    /api/blog                - Get blog posts
GET    /api/blog/:slug          - Get single post
POST   /api/blog                - Create post (admin)
PUT    /api/blog/:id            - Update post (admin)
DELETE /api/blog/:id            - Delete post (admin)
```

#### Discounts
```
GET    /api/discounts           - Get discounts
POST   /api/discounts           - Create discount (admin)
PUT    /api/discounts/:id       - Update discount (admin)
DELETE /api/discounts/:id       - Delete discount (admin)
```

#### Admin
```
GET    /api/admin/stats         - Get admin stats
GET    /api/admin/analytics     - Get analytics
GET    /api/admin/users         - Get all users
PUT    /api/admin/users/:id     - Update user
```

#### Content
```
GET    /api/content/:key        - Get content
POST   /api/content/:key        - Update content (admin)
```

#### Settings
```
GET    /api/settings            - Get settings
PUT    /api/settings            - Update settings (admin)
```

---

## 🧪 Testing Your API

### 1. Test Health Endpoint
```bash
curl https://clothing-shopapi-production.up.railway.app/health
```

### 2. Test Products Endpoint
```bash
curl https://clothing-shopapi-production.up.railway.app/api/products
```

### 3. Test Categories
```bash
curl https://clothing-shopapi-production.up.railway.app/api/categories
```

### 4. Test with Browser
Visit:
- Health: https://clothing-shopapi-production.up.railway.app/health
- Products: https://clothing-shopapi-production.up.railway.app/api/products
- Categories: https://clothing-shopapi-production.up.railway.app/api/categories

---

## 🔧 For Your Frontend Apps

### Update Environment Variables

#### In Vercel (Web App):
```
NEXT_PUBLIC_API_URL=https://clothing-shopapi-production.up.railway.app/api
```

#### In Vercel (Admin App):
```
NEXT_PUBLIC_API_URL=https://clothing-shopapi-production.up.railway.app/api
```

**Note:** Notice the `/api` at the end - this is important!

---

## ✅ Current Status

- ✅ API: Running on Railway
- ✅ Health Check: Working
- ✅ Database: Connected
- ✅ Routes: All under `/api/*`
- ⏳ Web App: Ready for Vercel deployment
- ⏳ Admin App: Ready for Vercel deployment

---

## 🚀 Next Steps

1. **Deploy Web App to Vercel:**
   - Set `NEXT_PUBLIC_API_URL=https://clothing-shopapi-production.up.railway.app/api`

2. **Deploy Admin App to Vercel:**
   - Set `NEXT_PUBLIC_API_URL=https://clothing-shopapi-production.up.railway.app/api`

3. **Update Railway CORS:**
   - Add Vercel URLs to `ALLOWED_ORIGINS` environment variable

4. **Test Full Stack:**
   - Test frontend → API communication
   - Test authentication
   - Test product listings
   - Test orders

---

## 📝 Important Notes

1. **Root Path (`/`) Returns 404:**
   - ✅ This is **normal and expected**
   - ✅ All API routes are under `/api/*`
   - ✅ Use `/health` for health checks

2. **API Base URL:**
   - Base: `https://clothing-shopapi-production.up.railway.app`
   - API Routes: `https://clothing-shopapi-production.up.railway.app/api/*`
   - Health: `https://clothing-shopapi-production.up.railway.app/health`

3. **CORS Configuration:**
   - Make sure your Vercel URLs are in `ALLOWED_ORIGINS`
   - Format: `https://web-app.vercel.app,https://admin-app.vercel.app`

---

**Your API is working perfectly! The 404 on root is expected behavior.** ✅

