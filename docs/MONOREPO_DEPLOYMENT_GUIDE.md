# Monorepo Deployment Guide - FashionHub

**How to deploy a monorepo with shared packages (@clothing-shop/ui, @clothing-shop/utils, @clothing-shop/types)**

## 📁 Your Structure

```
Web FashionHub/
├── apps/
│   ├── web/          (uses @clothing-shop/ui, utils, types)
│   ├── admin/        (uses @clothing-shop/ui, utils, types)
│   └── api/          (standalone)
├── packages/
│   ├── ui/           (shared UI components)
│   ├── utils/        (shared utilities)
│   └── types/        (shared TypeScript types)
└── package.json      (workspace root)
```

## ✅ Good News!

Your Next.js configs already have `transpilePackages` configured, which means Next.js will handle the shared packages during build. We just need to configure the deployment platforms correctly.

---

## 🚀 Deployment Strategy

### Option 1: Vercel (Recommended - Handles Monorepos Automatically)

Vercel has **built-in monorepo support** and will automatically:
- Detect workspace structure
- Install all dependencies (including workspace packages)
- Build shared packages before building apps

### Option 2: Manual Configuration (For Other Platforms)

If using other platforms, you need to ensure workspace dependencies are installed.

---

## 📋 Step-by-Step Deployment

### Step 1: Deploy Backend API (Railway) - Simple

The API doesn't use shared packages, so it's straightforward:

1. **Go to Railway**
   - New Project → Deploy from GitHub
   - Select your repo

2. **Configure:**
   ```
   Root Directory: apps/api
   Build Command: (leave empty or: cd apps/api && npm install)
   Start Command: node server.js
   ```

3. **Environment Variables:**
   ```
   MONGODB_URI=your-connection-string
   JWT_SECRET=your-secret
   ALLOWED_ORIGINS=https://fashionhub.com
   FRONTEND_URL=https://fashionhub.com
   ```

4. **Deploy** - Railway will handle it automatically

---

### Step 2: Deploy Web App (Vercel) - Monorepo Setup

Vercel automatically detects monorepos, but we need to configure it:

1. **Go to Vercel**
   - New Project → Import GitHub repo
   - Select your FashionHub repository

2. **Configure Project Settings:**
   ```
   Framework Preset: Next.js
   Root Directory: apps/web
   Build Command: npm run build
   Output Directory: .next
   Install Command: npm install
   ```

3. **Important: Vercel Monorepo Settings**
   ```
   Go to: Settings → General → Root Directory
   Set to: apps/web
   
   Vercel will automatically:
   - Detect it's a monorepo (sees package.json with workspaces)
   - Install root dependencies
   - Install workspace dependencies
   - Build shared packages
   - Build the web app
   ```

4. **Environment Variables:**
   ```
   NEXT_PUBLIC_API_URL=https://your-railway-url.railway.app/api
   NEXT_PUBLIC_WEB_URL=https://fashionhub.com
   NODE_ENV=production
   ```

5. **Deploy**
   - Vercel will:
     1. Run `npm install` at root (installs all workspace deps)
     2. Build shared packages if needed
     3. Build `apps/web` with Next.js
     4. The `transpilePackages` in next.config.js handles the rest

---

### Step 3: Deploy Admin App (Vercel) - Separate Project

Same process, different root:

1. **Create New Project in Vercel**
   - Same repository
   - Different project name (e.g., "fashionhub-admin")

2. **Configure:**
   ```
   Root Directory: apps/admin
   Framework: Next.js
   Build Command: npm run build
   Output Directory: .next
   Install Command: npm install
   ```

3. **Environment Variables:**
   ```
   NEXT_PUBLIC_API_URL=https://your-railway-url.railway.app/api
   NEXT_PUBLIC_WEB_URL=https://fashionhub.com
   NODE_ENV=production
   ```

4. **Deploy**
   - Same process as web app

---

## 🔧 Alternative: If Vercel Doesn't Auto-Detect Workspaces

If you encounter issues, create a `vercel.json` in the root:

```json
{
  "buildCommand": "npm install && npm run build",
  "installCommand": "npm install",
  "framework": null
}
```

But this shouldn't be needed - Vercel handles it automatically.

---

## 🎯 How It Works

### During Build:

1. **Vercel detects monorepo:**
   - Sees root `package.json` with `workspaces: ["apps/*", "packages/*"]`
   - Understands the structure

2. **Installs dependencies:**
   ```bash
   npm install  # At root
   # This installs:
   # - Root dependencies
   # - All workspace dependencies (apps/web, apps/admin, packages/*)
   ```

3. **Next.js build:**
   ```bash
   cd apps/web
   npm run build
   ```

4. **Next.js transpilePackages:**
   - Your `next.config.js` has: `transpilePackages: ['@clothing-shop/ui', '@clothing-shop/utils', '@clothing-shop/types']`
   - Next.js automatically compiles these packages during build
   - No need to pre-build packages!

---

## ✅ Verification Checklist

After deployment, verify:

1. **Web App Builds Successfully**
   - Check Vercel build logs
   - Should see: "Installing dependencies from workspace"
   - Should see: "Compiling @clothing-shop/ui, @clothing-shop/utils, @clothing-shop/types"

2. **Admin App Builds Successfully**
   - Same process

3. **Shared Components Work**
   - Login to admin
   - Check if UI components render (LoadingButton, etc.)
   - Check if utils work (API calls, auth store)

4. **No Import Errors**
   - Check browser console
   - Should not see: "Cannot find module '@clothing-shop/ui'"

---

## 🐛 Troubleshooting

### Issue: "Cannot find module '@clothing-shop/ui'"

**Solution:**
1. Check Root Directory is set correctly in Vercel
2. Verify `transpilePackages` in `next.config.js`
3. Check build logs - should see workspace installation

### Issue: Build Fails with Workspace Errors

**Solution:**
1. Ensure root `package.json` has correct workspaces:
   ```json
   "workspaces": ["apps/*", "packages/*"]
   ```

2. Add to Vercel build settings:
   ```
   Install Command: npm install --legacy-peer-deps
   ```

### Issue: Shared Packages Not Updating

**Solution:**
1. Make sure you commit changes to packages
2. Redeploy the apps after updating packages
3. Vercel will rebuild everything

---

## 📝 Vercel Configuration (Optional - Usually Not Needed)

If you need explicit configuration, create `vercel.json` in root:

```json
{
  "version": 2,
  "buildCommand": "npm install && npm run build",
  "installCommand": "npm install",
  "ignoreCommand": "git diff --quiet HEAD^ HEAD ./"
}
```

But Vercel should auto-detect everything!

---

## 🎯 Quick Deploy Commands

### For Vercel CLI (Alternative Method):

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy Web App
cd apps/web
vercel --prod

# Deploy Admin App (in separate terminal)
cd apps/admin
vercel --prod
```

Vercel CLI also handles monorepos automatically.

---

## ✅ Summary

**The key points:**

1. ✅ Your `next.config.js` already has `transpilePackages` - this is perfect!
2. ✅ Vercel automatically detects monorepos
3. ✅ Set Root Directory to `apps/web` or `apps/admin`
4. ✅ Vercel installs all workspace dependencies automatically
5. ✅ Next.js compiles shared packages during build
6. ✅ No need to pre-build packages!

**You're all set!** Just deploy with Root Directory set correctly, and Vercel handles the rest.

---

## 📚 Additional Resources

- Vercel Monorepo Docs: https://vercel.com/docs/monorepos
- Next.js Transpile Packages: https://nextjs.org/docs/app/api-reference/next-config-js/transpilePackages

---

**Your monorepo is deployment-ready! 🚀**

