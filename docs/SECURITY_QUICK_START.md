# Security Quick Start Guide

## 🚀 Quick Security Setup

### 1. Install Security Dependencies

```bash
cd apps/api
npm install helmet express-rate-limit express-mongo-sanitize xss-clean hpp
```

### 2. Environment Variables

Add to `apps/api/.env`:

```env
# Required Security Variables
JWT_SECRET=your-very-secure-secret-key-minimum-32-characters-long-random-string
JWT_EXPIRE=7d
NODE_ENV=production
ALLOWED_ORIGINS=https://yourdomain.com,https://admin.yourdomain.com
MONGODB_URI=mongodb://...
PORT=5001
```

**Important:**
- Use a strong, random JWT_SECRET (32+ characters)
- Never commit `.env` files
- Use different secrets for dev/prod

### 3. Verify Security Middleware

All security middleware is automatically applied in `server.js`. Verify the order:

1. Helmet (security headers)
2. CORS (with whitelist)
3. Request ID
4. Security headers
5. Security logging
6. Request size limiting
7. Body parsing
8. Data sanitization
9. Rate limiting

### 4. Test Security

```bash
# Test rate limiting
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test"}'

# Test CORS
curl -H "Origin: http://localhost:3000" \
  http://localhost:5001/api/products

# Check security headers
curl -I http://localhost:5001/api/products
```

---

## 🔒 Key Security Features

### ✅ Implemented

- **Rate Limiting**: Prevents brute force attacks
- **Input Validation**: All inputs validated
- **Data Sanitization**: XSS, injection prevention
- **Security Headers**: CSP, HSTS, X-Frame-Options
- **Authentication**: Secure JWT tokens
- **Authorization**: Role-based access control
- **CORS**: Whitelist-based origin checking
- **Error Handling**: No information leakage
- **Logging**: Security event tracking

### 📝 Quick Reference

**Rate Limits:**
- General API: 100 req/15min
- Auth: 5 req/15min
- Password Reset: 3 req/hour
- Upload: 20 req/hour
- Admin: 50 req/15min

**Password Requirements:**
- Min 8 characters
- Uppercase + lowercase + number
- Max 128 characters

**Security Headers:**
- Content-Security-Policy
- X-Content-Type-Options
- X-Frame-Options
- Strict-Transport-Security
- And more...

---

## 🛡️ Common Security Tasks

### Adding Rate Limiting to New Route

```javascript
const { apiLimiter } = require('../middleware/security');

router.post('/new-endpoint', apiLimiter, handler);
```

### Adding Validation to Route

```javascript
const { validateProduct } = require('../middleware/validation');

router.post('/products', validateProduct, handler);
```

### Protecting Route with Auth

```javascript
const { auth, admin } = require('../middleware/auth');

// Require authentication
router.get('/protected', auth, handler);

// Require admin
router.get('/admin-only', auth, admin, handler);
```

---

## ⚠️ Security Checklist

Before going to production:

- [ ] Strong JWT_SECRET set (32+ chars)
- [ ] ALLOWED_ORIGINS configured
- [ ] HTTPS enabled
- [ ] NODE_ENV=production
- [ ] Rate limiting enabled
- [ ] Security headers configured
- [ ] Input validation on all endpoints
- [ ] Error handling doesn't leak info
- [ ] Logging configured
- [ ] Dependencies updated
- [ ] Security audit completed

---

## 📚 Documentation

For detailed information, see:
- [SECURITY_IMPLEMENTATION_GUIDE.md](./SECURITY_IMPLEMENTATION_GUIDE.md)

---

## 🆘 Security Issues?

1. Check security logs
2. Review rate limit violations
3. Check authentication failures
4. Review error logs
5. Contact security team

