# Fix: API Still Using localhost Instead of Railway URL

## 🔍 Problem

Your app is still trying to connect to `http://localhost:5001/api` instead of your Railway URL.

**Error:**
```
POST http://localhost:5001/api/auth/login net::ERR_CONNECTION_REFUSED
```

## ✅ Solution

The API URL is configured in multiple places. You need to update it based on where you're running the app.

---

## 🏠 If Running Locally (Development)

### Step 1: Create `.env.local` Files

#### For Admin App (`apps/admin/.env.local`):
```env
NEXT_PUBLIC_API_URL=https://clothing-shopapi-production.up.railway.app/api
```

#### For Web App (`apps/web/.env.local`):
```env
NEXT_PUBLIC_API_URL=https://clothing-shopapi-production.up.railway.app/api
```

### Step 2: Restart Development Server

After creating/updating `.env.local`:
```bash
# Stop your dev server (Ctrl+C)
# Then restart:
npm run dev:admin
# or
npm run dev:web
```

**Important:** Next.js only reads `.env.local` on server start, so you MUST restart!

---

## ☁️ If Deployed on Vercel (Production)

### Step 1: Add Environment Variable in Vercel

#### For Admin App:
1. Go to Vercel Dashboard
2. Select your **Admin** project
3. Go to **Settings** → **Environment Variables**
4. Click **Add New**
5. Add:
   ```
   Name: NEXT_PUBLIC_API_URL
   Value: https://clothing-shopapi-production.up.railway.app/api
   Environment: Production, Preview, Development (select all)
   ```
6. Click **Save**

#### For Web App:
1. Go to Vercel Dashboard
2. Select your **Web** project
3. Go to **Settings** → **Environment Variables**
4. Click **Add New**
5. Add:
   ```
   Name: NEXT_PUBLIC_API_URL
   Value: https://clothing-shopapi-production.up.railway.app/api
   Environment: Production, Preview, Development (select all)
   ```
6. Click **Save**

### Step 2: Redeploy

After adding the environment variable:
1. Go to **Deployments** tab
2. Click **...** on the latest deployment
3. Click **Redeploy**
4. Wait for deployment to complete

**Important:** Environment variables are only available after redeploy!

---

## 🔍 Verify Configuration

### Check Where API URL is Used

The API URL is configured in:
1. `packages/utils/src/api.ts` - Main API client
2. `apps/admin/next.config.js` - Admin config
3. `apps/web/next.config.js` - Web config

All use: `process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'`

### Verify Environment Variable

#### In Browser Console (After Deploy):
```javascript
console.log(process.env.NEXT_PUBLIC_API_URL)
// Should show: https://clothing-shopapi-production.up.railway.app/api
```

#### In Next.js (Server-side):
The variable is available as `process.env.NEXT_PUBLIC_API_URL`

---

## 🚨 Common Issues

### Issue 1: Variable Not Set
**Symptom:** Still using localhost
**Fix:** Make sure you added `NEXT_PUBLIC_API_URL` in Vercel

### Issue 2: Not Redeployed
**Symptom:** Variable set but still using localhost
**Fix:** Redeploy after adding environment variable

### Issue 3: Wrong Value
**Symptom:** Getting CORS errors
**Fix:** Make sure URL ends with `/api`:
```
✅ Correct: https://clothing-shopapi-production.up.railway.app/api
❌ Wrong:   https://clothing-shopapi-production.up.railway.app
```

### Issue 4: Local Development
**Symptom:** Running locally but want to use Railway API
**Fix:** Create `.env.local` file (see above)

---

## ✅ Quick Checklist

### For Local Development:
- [ ] Created `apps/admin/.env.local`
- [ ] Created `apps/web/.env.local`
- [ ] Added `NEXT_PUBLIC_API_URL=https://clothing-shopapi-production.up.railway.app/api`
- [ ] Restarted dev server

### For Vercel Deployment:
- [ ] Added `NEXT_PUBLIC_API_URL` in Admin project
- [ ] Added `NEXT_PUBLIC_API_URL` in Web project
- [ ] Set value to `https://clothing-shopapi-production.up.railway.app/api`
- [ ] Selected all environments (Production, Preview, Development)
- [ ] Redeployed both projects

---

## 🧪 Test After Fix

1. **Open your app** (local or Vercel)
2. **Open browser console** (F12)
3. **Try to login**
4. **Check Network tab** - Should see requests to:
   ```
   https://clothing-shopapi-production.up.railway.app/api/auth/login
   ```
   NOT:
   ```
   http://localhost:5001/api/auth/login
   ```

---

## 📝 Important Notes

1. **`NEXT_PUBLIC_` Prefix:**
   - Variables starting with `NEXT_PUBLIC_` are exposed to the browser
   - This is required for client-side API calls

2. **Environment Files:**
   - `.env.local` - Local development (gitignored)
   - Vercel Environment Variables - Production/Preview

3. **Rebuild Required:**
   - Next.js bakes env vars into the build
   - Must rebuild/redeploy after changing env vars

---

## 🚀 After Fix

Once configured correctly:
- ✅ API calls will go to Railway
- ✅ No more localhost errors
- ✅ Full stack will work end-to-end

---

**Fix this and your app will connect to Railway API! 🎉**

