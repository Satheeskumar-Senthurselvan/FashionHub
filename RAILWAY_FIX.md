# Railway API Error Fix

## ❌ Error: Cannot find module '/app/server.js'

This happens because Railway isn't finding `server.js` in the correct location.

## ✅ Solution: Update Start Command

### Option 1: Use npm start (Recommended)
```
npm start
```
This uses the `start` script from `package.json` which is `node server.js`, and npm will run it from the correct directory.

### Option 2: Use explicit path
```
cd apps/api && node server.js
```
This explicitly changes to the API directory first.

### Option 3: Use full relative path (if Root Directory is not set)
```
node apps/api/server.js
```
Use this if Root Directory isn't working.

---

## 🔧 Step-by-Step Fix

1. **Go to Railway Dashboard**
   - Open your service
   - Go to "Settings" tab

2. **Check Root Directory**
   - Make sure "Root Directory" is set to: `apps/api`
   - If not set, add it now

3. **Update Start Command**
   - Go to "Deploy" section
   - Find "Custom Start Command"
   - Change from `node server.js` to:
     ```
     npm start
     ```
   - OR use:
     ```
     cd apps/api && node server.js
     ```

4. **Save and Redeploy**
   - Click "Save"
   - Railway will automatically redeploy
   - Check logs to verify it starts correctly

---

## ✅ Verification

After redeploy, check logs for:
```
Server running on port 5001
```

If you see this, it's working! 🎉

---

## 🔍 Why This Happens

Railway needs to know:
1. **Where your code is** (Root Directory: `apps/api`)
2. **How to start it** (Start Command: `npm start` or `node server.js`)

If Root Directory is set correctly, `npm start` will work because it runs from that directory.

---

## 📝 Recommended Configuration

**Root Directory:** `apps/api`
**Start Command:** `npm start`

This is the cleanest solution because:
- ✅ Uses the standard npm script
- ✅ Works with Root Directory setting
- ✅ No path issues
- ✅ Matches your package.json

---

**Fix this and your API will deploy successfully! 🚀**

