# Fix CORS Error - Railway API

## 🔍 Problem

**Error:**
```
Access to XMLHttpRequest at 'https://clothing-shopapi-production.up.railway.app/api/auth/login' 
from origin 'https://fashion-hub-admin-delta.vercel.app' has been blocked by CORS policy: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

## ✅ What This Means

Your **Admin app** (on Vercel) is trying to call your **API** (on Railway), but Railway is **blocking the request** because the Vercel URL is not in the allowed origins list.

---

## 🔧 Solution: Update Railway CORS Settings

### Step 1: Go to Railway Dashboard

1. Open: https://railway.app
2. Select your **API service** (clothing-shopapi-production)
3. Go to **Variables** tab

### Step 2: Update ALLOWED_ORIGINS

Find the `ALLOWED_ORIGINS` environment variable and update it to include your Vercel URLs:

**Current (probably missing Vercel URLs):**
```
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

**Update to (add your Vercel URLs):**
```
ALLOWED_ORIGINS=https://fashion-hub-admin-delta.vercel.app,https://your-web-app.vercel.app,http://localhost:3000,http://localhost:3001
```

**Format:**
- Separate URLs with **commas** (no spaces)
- Include **https://** for production URLs
- Include **http://localhost** for local development

### Step 3: Add Other Required Variables (If Missing)

Make sure these are also set:

```
FRONTEND_URL=https://your-web-app.vercel.app
ADMIN_URL=https://fashion-hub-admin-delta.vercel.app
```

### Step 4: Redeploy

After updating environment variables:
1. Railway will **automatically redeploy** (or click "Redeploy" if needed)
2. Wait for deployment to complete (~1-2 minutes)

---

## 📋 Complete CORS Configuration

### For Production:

```
ALLOWED_ORIGINS=https://fashion-hub-admin-delta.vercel.app,https://your-web-app.vercel.app,https://fashionhub.com,https://admin.fashionhub.com
FRONTEND_URL=https://your-web-app.vercel.app
ADMIN_URL=https://fashion-hub-admin-delta.vercel.app
```

### For Development (Include Localhost):

```
ALLOWED_ORIGINS=https://fashion-hub-admin-delta.vercel.app,https://your-web-app.vercel.app,http://localhost:3000,http://localhost:3001
FRONTEND_URL=https://your-web-app.vercel.app
ADMIN_URL=https://fashion-hub-admin-delta.vercel.app
```

---

## 🔍 How CORS Works

### What is CORS?

**CORS (Cross-Origin Resource Sharing)** is a security feature that:
- ✅ Prevents websites from making unauthorized requests
- ✅ Protects your API from malicious sites
- ✅ Only allows requests from approved origins

### Why You're Getting This Error

1. **Your Admin app** is on: `https://fashion-hub-admin-delta.vercel.app`
2. **Your API** is on: `https://clothing-shopapi-production.up.railway.app`
3. **Different origins** = Cross-origin request
4. **Railway API** checks if the origin is in `ALLOWED_ORIGINS`
5. **Not found** = Request blocked ❌

### After Fix:

1. **Admin app** makes request to Railway API
2. **Railway API** checks `ALLOWED_ORIGINS`
3. **Finds** `https://fashion-hub-admin-delta.vercel.app` ✅
4. **Allows** the request ✅
5. **Returns** data successfully ✅

---

## ✅ Step-by-Step Fix

### 1. Open Railway Dashboard
```
https://railway.app → Your API Service → Variables
```

### 2. Find ALLOWED_ORIGINS
Look for the `ALLOWED_ORIGINS` variable

### 3. Update Value
Add your Vercel URLs:
```
https://fashion-hub-admin-delta.vercel.app,https://your-web-app.vercel.app
```

**If you have localhost for development:**
```
https://fashion-hub-admin-delta.vercel.app,https://your-web-app.vercel.app,http://localhost:3000,http://localhost:3001
```

### 4. Save
Click **Save** or **Update**

### 5. Wait for Redeploy
Railway will automatically redeploy (watch the logs)

### 6. Test
Try logging in again from your admin app

---

## 🧪 Verify CORS is Fixed

### Test 1: Check Response Headers

Open browser DevTools → Network tab → Try login → Check response headers:

**Should see:**
```
Access-Control-Allow-Origin: https://fashion-hub-admin-delta.vercel.app
```

### Test 2: Try Login Again

1. Go to your admin app
2. Try to login
3. Should work now! ✅

---

## 🚨 Common CORS Issues

### Issue 1: Missing Protocol
```
❌ Wrong: fashion-hub-admin-delta.vercel.app
✅ Correct: https://fashion-hub-admin-delta.vercel.app
```

### Issue 2: Trailing Slash
```
❌ Wrong: https://fashion-hub-admin-delta.vercel.app/
✅ Correct: https://fashion-hub-admin-delta.vercel.app
```

### Issue 3: Spaces in List
```
❌ Wrong: https://url1.com, https://url2.com
✅ Correct: https://url1.com,https://url2.com
```

### Issue 4: Not Redeployed
**Symptom:** Updated variable but still getting CORS error
**Fix:** Wait for Railway to redeploy (check deployment logs)

---

## 📝 Complete Railway Environment Variables

Make sure you have all these set:

```env
# Server
PORT=5001
NODE_ENV=production

# Database
MONGODB_URI=your-mongodb-connection-string

# Security
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d

# CORS (IMPORTANT!)
ALLOWED_ORIGINS=https://fashion-hub-admin-delta.vercel.app,https://your-web-app.vercel.app,http://localhost:3000,http://localhost:3001
FRONTEND_URL=https://your-web-app.vercel.app
ADMIN_URL=https://fashion-hub-admin-delta.vercel.app

# OAuth (if using)
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=https://clothing-shopapi-production.up.railway.app/api/auth/google/callback

# Cloudinary (if using)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

---

## ✅ Quick Checklist

- [ ] Opened Railway Dashboard
- [ ] Found `ALLOWED_ORIGINS` variable
- [ ] Added `https://fashion-hub-admin-delta.vercel.app`
- [ ] Added your web app URL (if deployed)
- [ ] Added localhost URLs (for development)
- [ ] No spaces between URLs (comma-separated)
- [ ] Saved the variable
- [ ] Waited for redeploy
- [ ] Tested login again

---

## 🚀 After Fix

Once CORS is configured correctly:
- ✅ Admin app can call Railway API
- ✅ Web app can call Railway API
- ✅ No more CORS errors
- ✅ Full stack works end-to-end

---

**Update `ALLOWED_ORIGINS` in Railway and your CORS error will be fixed! 🎉**

