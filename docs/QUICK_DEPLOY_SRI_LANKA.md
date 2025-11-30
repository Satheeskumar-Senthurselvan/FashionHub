# Quick Deploy Guide - Sri Lanka 🇱🇰

**Fastest way to get your site live in Sri Lanka (30 minutes)**

## 🎯 Quick Steps

### 1. Get Domain (5 minutes)
- Go to **Namecheap.com** or **Cloudflare Registrar**
- Search for your domain (e.g., `fashionhub.lk` or `fashionhub.com`)
- Purchase (~$10-15/year)
- **Skip DNS setup for now** - we'll do it later

### 2. Deploy Backend (10 minutes)

**Railway (Easiest):**
1. Go to https://railway.app
2. Sign up with GitHub
3. New Project → Deploy from GitHub
4. Select your repo
5. Set Root: `apps/api`
6. Add these environment variables:
   ```
   MONGODB_URI=your-mongodb-connection-string
   JWT_SECRET=generate-random-32-char-string
   ALLOWED_ORIGINS=https://yourdomain.com
   FRONTEND_URL=https://yourdomain.com
   ```
7. Deploy → Copy the URL (e.g., `https://api-production.up.railway.app`)

**MongoDB Atlas (5 minutes):**
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up (free)
3. Create cluster → Choose **Mumbai** region (closest to SL)
4. Create database user
5. Network Access → Add `0.0.0.0/0`
6. Copy connection string → Use in Railway

### 3. Deploy Frontend (10 minutes)

**Vercel (Free):**
1. Go to https://vercel.com
2. Sign up with GitHub
3. New Project → Import repo
4. **For Web App:**
   - Root: `apps/web`
   - Env vars:
     ```
     NEXT_PUBLIC_API_URL=https://your-railway-url/api
     NEXT_PUBLIC_WEB_URL=https://yourdomain.com
     ```
5. Deploy
6. **For Admin App (New Project):**
   - Root: `apps/admin`
   - Same env vars
   - Deploy

### 4. Connect Domain (5 minutes)

**In Vercel:**
1. Project → Settings → Domains
2. Add: `yourdomain.com`
3. Copy DNS records shown

**In Namecheap:**
1. Domain List → Manage → Advanced DNS
2. Add A record: `@` → `76.76.21.21`
3. Add CNAME: `www` → `cname.vercel-dns.com`
4. Save

**Wait 5-10 minutes** for DNS to propagate

### 5. Create Admin User

**Option A - Railway Console:**
```bash
cd apps/api
npm run create-admin
```

**Option B - MongoDB Atlas:**
1. Browse Collections → users
2. Insert document with role: "admin"

## 💰 Total Cost

- **Domain**: $10-15/year (one-time)
- **Hosting**: **FREE** (Vercel + Railway free tiers)
- **Database**: **FREE** (MongoDB Atlas 512MB)
- **Total**: **$0-1.25/month** (just domain cost)

## ✅ Test Your Site

1. Visit: `https://yourdomain.com`
2. Login to admin: Create admin user first
3. Add a product
4. Test checkout

## 🚨 Common Issues

**Domain not working?**
- Wait 24 hours for DNS
- Check: https://www.whatsmydns.net

**API errors?**
- Check `ALLOWED_ORIGINS` in Railway
- Verify MongoDB connection string

**Slow in Sri Lanka?**
- MongoDB region should be Mumbai
- Vercel CDN handles speed automatically

## 📚 Detailed Guide

See `docs/LOW_BUDGET_DEPLOYMENT_SRI_LANKA.md` for complete instructions.

---

**You're done! Your site is live! 🎉**

