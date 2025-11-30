# Vercel Monorepo Setup - Quick Reference

## 🎯 For FashionHub Monorepo

### Web App Deployment

**In Vercel Dashboard:**

1. **Project Settings:**
   ```
   Root Directory: apps/web
   Framework: Next.js (auto-detected)
   Build Command: (leave default or: npm run build)
   Output Directory: .next
   Install Command: npm install
   ```

2. **Vercel Auto-Detects:**
   - ✅ Monorepo structure
   - ✅ Workspace dependencies
   - ✅ Shared packages

3. **Environment Variables:**
   ```
   NEXT_PUBLIC_API_URL=https://your-api.railway.app/api
   NEXT_PUBLIC_WEB_URL=https://fashionhub.com
   ```

### Admin App Deployment

**Same process, different root:**

```
Root Directory: apps/admin
(Everything else same)
```

## ✅ That's It!

Vercel handles:
- Installing workspace dependencies
- Building shared packages
- Transpiling with Next.js `transpilePackages`

**No extra configuration needed!**

