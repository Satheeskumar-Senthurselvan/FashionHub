# Railway Monorepo Fix - Cannot Find server.js

## 🔍 Problem

Railway is building your **entire monorepo** (detected workspace with 6 packages), but the Start Command `node server.js` is looking in `/app` (root) when `server.js` is actually in `/app/apps/api/server.js`.

## ✅ Solution: Update Start Command

You need to tell Railway to run the command from the `apps/api` directory.

### Fix 1: Use Full Path (Recommended)

**In Railway Settings → Deploy → Custom Start Command:**

Change from:
```
node server.js
```

To:
```
cd apps/api && node server.js
```

OR:
```
node apps/api/server.js
```

### Fix 2: Use npm start with Path

Change to:
```
cd apps/api && npm start
```

### Fix 3: Set Working Directory (If Railway Supports It)

Some Railway configurations allow setting a working directory. If available:
- **Working Directory:** `apps/api`
- **Start Command:** `node server.js`

---

## 🎯 Recommended Configuration

### Option A: Explicit Path (Most Reliable)
```
Start Command: cd apps/api && npm start
```

### Option B: Full Path
```
Start Command: node apps/api/server.js
```

### Option C: Root Directory + npm start
If you have **Root Directory** set to `apps/api`:
```
Root Directory: apps/api
Start Command: npm start
```

---

## 📝 Step-by-Step Fix

1. **Go to Railway Dashboard**
   - Open your service
   - Click "Settings" tab

2. **Check Root Directory**
   - Scroll to "Source" section
   - Verify "Root Directory" is set to: `apps/api`
   - If not set, add it now

3. **Update Start Command**
   - Scroll to "Deploy" section
   - Find "Custom Start Command"
   - Change to one of these:
     ```
     cd apps/api && npm start
     ```
     OR
     ```
     node apps/api/server.js
     ```

4. **Save**
   - Click "Save" or "Update"
   - Railway will automatically redeploy

5. **Verify**
   - Check deployment logs
   - You should see: `Server running on port 5001`

---

## 🔧 Why This Happens

Railway detected your monorepo structure:
```
↳ Found workspace with 6 packages
```

This means Railway is:
- ✅ Building the entire monorepo (correct)
- ✅ Installing all workspace dependencies (correct)
- ❌ Running Start Command from root `/app` (wrong)

Since `server.js` is in `apps/api/`, you need to either:
1. Set Root Directory to `apps/api` (tells Railway to work from there)
2. OR use a path in Start Command (`cd apps/api && ...`)

---

## ✅ Final Recommended Settings

**Root Directory:** `apps/api`  
**Start Command:** `cd apps/api && npm start`

OR (if Root Directory is working):

**Root Directory:** `apps/api`  
**Start Command:** `npm start`

---

## 🚀 After Fix

Once deployed successfully, you should see in logs:
```
Server running on port 5001
```

Then test your API:
```
https://your-railway-url.railway.app/health
```

---

**This will fix the "Cannot find module '/app/server.js'" error! 🎉**

