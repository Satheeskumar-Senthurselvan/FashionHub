# Fix Content Security Policy (CSP) Error

## 🔍 Problem

**Error:**
```
Connecting to 'https://clothing-shopapi-production.up.railway.app/api/...' 
violates the following Content Security Policy directive: 
"connect-src 'self' https://clothing-shopapi-production.up.railway.app/api ..."
```

## ✅ What's Wrong

The CSP `connect-src` directive was using:
```
https://clothing-shopapi-production.up.railway.app/api
```

But CSP `connect-src` **only accepts origins (domains), not paths!**

It should be:
```
https://clothing-shopapi-production.up.railway.app
```

(Without the `/api` path)

---

## 🔧 Fix Applied

I've updated both `apps/web/next.config.js` and `apps/admin/next.config.js` to:

1. Extract just the **origin** from `NEXT_PUBLIC_API_URL`
2. Use that origin in the CSP `connect-src` directive

**Before:**
```javascript
connect-src 'self' ${process.env.NEXT_PUBLIC_API_URL} ...
// This includes /api at the end - WRONG!
```

**After:**
```javascript
connect-src 'self' ${process.env.NEXT_PUBLIC_API_URL ? new URL(process.env.NEXT_PUBLIC_API_URL).origin : 'https://api.yourdomain.com'} ...
// This extracts just the origin - CORRECT!
```

---

## 🚀 Next Steps

### 1. Commit and Push Changes

```bash
git add apps/web/next.config.js apps/admin/next.config.js
git commit -m "Fix CSP connect-src to use origin only, not path"
git push
```

### 2. Redeploy on Vercel

Vercel will automatically redeploy when you push, but you can also:

1. Go to Vercel Dashboard
2. Select your project
3. Click **Redeploy** on the latest deployment

### 3. Test

After redeploy:
1. Clear browser cache (or use incognito)
2. Visit your app
3. Try to login
4. Check browser console - CSP errors should be gone! ✅

---

## 📝 What Changed

### `apps/web/next.config.js`
- Fixed CSP `connect-src` to extract origin from API URL
- Now uses: `new URL(process.env.NEXT_PUBLIC_API_URL).origin`

### `apps/admin/next.config.js`
- Added CSP headers (was missing)
- Uses same origin extraction logic

---

## ✅ Verification

After redeploy, check browser console:
- ❌ **Before:** CSP errors blocking API requests
- ✅ **After:** No CSP errors, API requests work

---

## 🔍 How CSP Works

**CSP `connect-src`** controls which URLs the browser can connect to via:
- `fetch()`
- `XMLHttpRequest`
- `WebSocket`
- etc.

**Rules:**
- ✅ Accepts: Origins (domains) like `https://example.com`
- ❌ Rejects: Paths like `https://example.com/api`

**Why:**
- CSP is about **where** you connect, not **what path** you use
- The path is part of your application logic, not security policy

---

## 📋 Complete CSP Fix

The fix ensures:
1. ✅ API origin is extracted correctly
2. ✅ CSP allows connections to Railway API
3. ✅ All API paths work (`/api/*`)
4. ✅ Other services still allowed (Cloudinary, Google, etc.)

---

**After redeploy, your CSP errors will be fixed! 🎉**

