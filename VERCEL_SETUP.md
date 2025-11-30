# ⚠️ IMPORTANT: Vercel Configuration Required

## The Issue

Vercel is trying to build from the root directory, but your Next.js app is in `apps/web`.

## ✅ Solution: Set Root Directory in Vercel Dashboard

**You MUST configure this in Vercel's dashboard, not in code:**

### Steps:

1. **Go to Vercel Dashboard**
   - Open your project: https://vercel.com/dashboard
   - Click on your FashionHub project

2. **Go to Settings**
   - Click "Settings" tab
   - Click "General" in the left sidebar

3. **Set Root Directory**
   - Scroll to "Root Directory"
   - Click "Edit"
   - Enter: `apps/web`
   - Click "Save"

4. **Verify Build Settings**
   - Framework Preset: Next.js (should auto-detect)
   - Build Command: `npm run build` (or leave default)
   - Output Directory: `.next` (or leave default)
   - Install Command: `npm install` (or leave default)

5. **Redeploy**
   - Go to "Deployments" tab
   - Click "..." on latest deployment
   - Click "Redeploy"

## Why This Happens

- Vercel needs to know which directory contains your Next.js app
- For monorepos, you must set this in the dashboard
- The `vercel.json` file alone isn't enough for monorepo root directory

## After Setting Root Directory

Vercel will:
1. ✅ Install dependencies from root (workspace setup)
2. ✅ Install dependencies for `apps/web`
3. ✅ Build shared packages automatically
4. ✅ Build your Next.js app successfully

---

**Once you set Root Directory to `apps/web` in Vercel dashboard, the build will succeed!**

