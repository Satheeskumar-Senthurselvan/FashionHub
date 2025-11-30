# 🚀 Deploy FashionHub.com Now!

**Quick reference for deploying FashionHub.com**

## ⚡ 5-Minute Quick Start

### 1. Get Domain
- **Namecheap.com** → Search "fashionhub.com" → Purchase (~$10/year)

### 2. Deploy Backend (Railway)
- Go to **railway.app** → New Project → GitHub repo
- Root: `apps/api`
- Add env vars (see below)
- Copy Railway URL

### 3. Deploy Frontend (Vercel)
- Go to **vercel.com** → New Project → GitHub repo
- Root: `apps/web` → Deploy
- Add env vars → Redeploy

### 4. Deploy Admin (Vercel - New Project)
- Same repo, Root: `apps/admin` → Deploy

### 5. Connect Domain
- Vercel → Settings → Domains → Add "fashionhub.com"
- Namecheap → DNS → Add A record: `@` → `76.76.21.21`
- Add CNAME: `www` → `cname.vercel-dns.com`

---

## 📋 Environment Variables

### Railway (API)
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/fashionhub
JWT_SECRET=generate-random-32-char-string
ALLOWED_ORIGINS=https://fashionhub.com,https://www.fashionhub.com
FRONTEND_URL=https://fashionhub.com
```

### Vercel (Web)
```env
NEXT_PUBLIC_API_URL=https://your-railway-url.railway.app/api
NEXT_PUBLIC_WEB_URL=https://fashionhub.com
```

### Vercel (Admin)
```env
NEXT_PUBLIC_API_URL=https://your-railway-url.railway.app/api
NEXT_PUBLIC_WEB_URL=https://fashionhub.com
```

---

## 📚 Full Guides

- **Official Deployment:** `docs/OFFICIAL_DEPLOYMENT_FASHIONHUB.md`
- **Low Budget (Sri Lanka):** `docs/LOW_BUDGET_DEPLOYMENT_SRI_LANKA.md`
- **Quick Deploy:** `docs/QUICK_DEPLOY_SRI_LANKA.md`

---

## ✅ After Deployment

1. Create admin user (Railway console or MongoDB)
2. Login to https://admin.fashionhub.com
3. Configure settings
4. Add products
5. Go live! 🎉

---

**Need help?** Check the detailed guides in `docs/` folder.

