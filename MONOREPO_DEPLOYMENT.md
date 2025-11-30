# 🚀 Monorepo Deployment - Quick Start

## Your Structure
```
Web FashionHub/
├── apps/
│   ├── web/     → Deploy to Vercel (Root: apps/web)
│   ├── admin/   → Deploy to Vercel (Root: apps/admin)  
│   └── api/     → Deploy to Railway (Root: apps/api)
└── packages/    → Shared packages (auto-handled)
    ├── ui/
    ├── utils/
    └── types/
```

## ✅ How It Works

### Vercel (Web & Admin Apps)
1. **Set Root Directory** to `apps/web` or `apps/admin`
2. **Vercel auto-detects:**
   - Monorepo structure ✅
   - Workspace dependencies ✅
   - Installs shared packages automatically ✅
3. **Next.js `transpilePackages`** compiles shared packages during build ✅

### Railway (API)
- Simple: Just set Root Directory to `apps/api`
- No shared packages needed

## 📋 Deployment Steps

### 1. Railway (API)
```
Root Directory: apps/api
That's it! No special config needed.
```

### 2. Vercel (Web App)
```
Root Directory: apps/web
Framework: Next.js
Environment Variables: (add your API URL)
Deploy!
```

### 3. Vercel (Admin App - New Project)
```
Root Directory: apps/admin
Framework: Next.js
Environment Variables: (add your API URL)
Deploy!
```

## ✅ That's It!

**Vercel handles everything automatically:**
- ✅ Installs workspace dependencies
- ✅ Builds shared packages
- ✅ Your `transpilePackages` config handles the rest

**No extra configuration needed!**

## 📚 Detailed Guide

See: `docs/MONOREPO_DEPLOYMENT_GUIDE.md` for complete instructions.

---

**Your monorepo is ready to deploy! 🎉**

