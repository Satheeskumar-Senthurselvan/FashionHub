# Low Budget Deployment Guide for Sri Lanka 🇱🇰

This guide will help you deploy your FashionHub website in Sri Lanka on a minimal budget.

## 💰 Budget Breakdown (Approximate)

| Service | Cost (Monthly) | Cost (Annual) | Notes |
|---------|---------------|---------------|-------|
| Domain (.com) | - | $10-15/year | One-time annual payment |
| Domain (.lk) | - | LKR 2,500-5,000/year | Local Sri Lankan domain |
| Vercel (Frontend) | **FREE** | **FREE** | Unlimited for personal projects |
| Railway (Backend API) | **FREE** | **FREE** | $5/month after free tier |
| MongoDB Atlas | **FREE** | **FREE** | 512MB free tier |
| **Total (First Year)** | **$0-5/month** | **$10-20/year** | Extremely affordable! |

## 🌐 Step 1: Get a Domain Name

### Option A: International Domain (.com, .net, .org)

**Best Options for Low Budget:**

1. **Namecheap** (Recommended)
   - Cost: ~$10-15/year for .com
   - Payment: Credit card, PayPal
   - Website: https://www.namecheap.com
   - Pros: Cheap, easy to use, good support

2. **Google Domains** (Now Squarespace)
   - Cost: ~$12/year for .com
   - Website: https://domains.google
   - Pros: Simple interface, good integration

3. **Cloudflare Registrar**
   - Cost: ~$8-10/year for .com
   - Website: https://www.cloudflare.com/products/registrar
   - Pros: At-cost pricing, no markup

### Option B: Sri Lankan Domain (.lk)

**For Local Sri Lankan Presence:**

1. **LK Domain Registry**
   - Cost: LKR 2,500-5,000/year (~$8-15)
   - Website: https://www.nic.lk
   - Requirements: 
     - Business registration OR
     - Personal ID (NIC) for personal domains
   - Pros: Local presence, SEO benefits in Sri Lanka

2. **Local Registrars:**
   - **Dialog** - https://www.dialog.lk
   - **SLT** - https://www.slt.lk
   - **Lanka Domain Registry** - https://www.lankadomain.lk

**Recommendation:** Start with a .com domain from Namecheap (easiest and cheapest), then add .lk later if needed.

## 🚀 Step 2: Deploy Your Website (100% FREE)

### Frontend Deployment (Vercel) - FREE Forever

Vercel offers free hosting for Next.js apps with:
- ✅ Unlimited bandwidth
- ✅ Free SSL certificates
- ✅ Custom domain support
- ✅ Automatic deployments
- ✅ Global CDN

**Deployment Steps:**

1. **Create Vercel Account**
   - Go to https://vercel.com
   - Sign up with GitHub (free)

2. **Deploy Web App**
   ```
   a. Click "New Project"
   b. Import your GitHub repository
   c. Root Directory: apps/web
   d. Framework: Next.js (auto-detected)
   e. Add Environment Variables:
      - NEXT_PUBLIC_API_URL=https://your-api.railway.app/api
      - NEXT_PUBLIC_ADMIN_URL=https://your-admin.vercel.app
      - NEXT_PUBLIC_WEB_URL=https://yourdomain.com
   f. Click "Deploy"
   ```

3. **Deploy Admin App** (Separate Project)
   ```
   a. Create another project in Vercel
   b. Same repository, but Root Directory: apps/admin
   c. Add Environment Variables:
      - NEXT_PUBLIC_API_URL=https://your-api.railway.app/api
      - NEXT_PUBLIC_WEB_URL=https://yourdomain.com
   d. Deploy
   ```

### Backend API Deployment (Railway) - FREE Tier Available

Railway offers:
- ✅ $5 free credit monthly
- ✅ Enough for small-medium traffic
- ✅ Easy deployment
- ✅ Automatic HTTPS

**Alternative Free Options:**
- **Render** - Free tier (sleeps after inactivity)
- **Fly.io** - Free tier available
- **Heroku** - No longer free, but cheap ($7/month)

**Railway Deployment Steps:**

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub (free)

2. **Deploy API**
   ```
   a. Click "New Project"
   b. Select "Deploy from GitHub repo"
   c. Choose your repository
   d. Set Root Directory: apps/api
   e. Add Environment Variables (see below)
   f. Railway will auto-deploy
   ```

3. **Get Your API URL**
   - Railway provides: `https://your-app.railway.app`
   - Use this in your frontend environment variables

### Database (MongoDB Atlas) - FREE Forever

MongoDB Atlas free tier includes:
- ✅ 512MB storage (enough for thousands of products)
- ✅ Shared cluster
- ✅ Free forever

**Setup Steps:**

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up (free)

2. **Create Cluster**
   ```
   a. Click "Build a Database"
   b. Choose FREE tier (M0)
   c. Select region closest to Sri Lanka:
      - Mumbai (closest)
      - Singapore (good alternative)
   d. Create cluster (takes 3-5 minutes)
   ```

3. **Configure Database**
   ```
   a. Create database user (username/password)
   b. Add IP address: 0.0.0.0/0 (allow all - for Railway)
   c. Get connection string
   d. Format: mongodb+srv://username:password@cluster.mongodb.net/database-name
   ```

## 🔧 Step 3: Environment Variables Setup

### For Railway (API Server):

```env
PORT=5001
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fashionhub
JWT_SECRET=your-super-secret-random-string-min-32-chars
JWT_EXPIRE=7d
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com,https://admin.yourdomain.com
FRONTEND_URL=https://yourdomain.com
ADMIN_URL=https://admin.yourdomain.com
```

**Generate JWT_SECRET:**
```bash
# On Mac/Linux:
openssl rand -base64 32

# Or use online generator:
# https://randomkeygen.com/
```

### For Vercel (Web App):

```env
NEXT_PUBLIC_API_URL=https://your-api.railway.app/api
NEXT_PUBLIC_ADMIN_URL=https://your-admin.vercel.app
NEXT_PUBLIC_WEB_URL=https://yourdomain.com
NODE_ENV=production
```

### For Vercel (Admin App):

```env
NEXT_PUBLIC_API_URL=https://your-api.railway.app/api
NEXT_PUBLIC_WEB_URL=https://yourdomain.com
NODE_ENV=production
```

## 🌍 Step 4: Connect Domain to Vercel

### After Deploying to Vercel:

1. **In Vercel Dashboard:**
   ```
   a. Go to your project
   b. Click "Settings" → "Domains"
   c. Click "Add Domain"
   d. Enter: yourdomain.com
   e. Click "Add"
   ```

2. **Configure DNS (At Your Domain Registrar):**

   **For Namecheap:**
   ```
   a. Go to Namecheap → Domain List → Manage
   b. Go to "Advanced DNS"
   c. Add these records:
   
   Type: A Record
   Host: @
   Value: 76.76.21.21
   TTL: Automatic
   
   Type: CNAME Record
   Host: www
   Value: cname.vercel-dns.com
   TTL: Automatic
   ```

   **For Cloudflare:**
   ```
   a. Add site to Cloudflare
   b. Update nameservers at registrar
   c. Add A record: @ → 76.76.21.21
   d. Add CNAME: www → cname.vercel-dns.com
   ```

3. **Wait for DNS Propagation**
   - Usually takes 5 minutes to 24 hours
   - Check: https://www.whatsmydns.net

4. **SSL Certificate**
   - Vercel automatically provides SSL (HTTPS)
   - Takes 5-10 minutes after DNS is configured

## 📱 Step 5: Create Admin User

After everything is deployed:

1. **Via Railway Console:**
   ```bash
   # SSH into Railway or use their console
   cd apps/api
   npm run create-admin
   ```

2. **Or via MongoDB Atlas:**
   ```javascript
   // In MongoDB Atlas → Browse Collections → users
   // Create a new document:
   {
     "name": "Your Name",
     "email": "admin@yourdomain.com",
     "password": "$2a$10$hashedpassword...", // Use bcrypt
     "role": "admin"
   }
   ```

3. **Or Register and Update:**
   - Register normally on your website
   - Go to MongoDB Atlas
   - Update user role to "admin"

## 🎯 Step 6: Optimize for Sri Lanka

### 1. Choose Closest Server Regions

**MongoDB Atlas:**
- Region: Mumbai (closest to Sri Lanka)
- Alternative: Singapore

**Railway:**
- Select region closest to Sri Lanka when available
- Default is usually US, but still fast with CDN

**Vercel:**
- Automatically uses global CDN
- Has edge locations worldwide

### 2. Local Payment Integration (Future)

For Sri Lankan customers, consider:
- **PayHere** - Local payment gateway
- **Dialog Pay** - Mobile payment
- **Cash on Delivery** - Already in your code

### 3. Local Currency

Update in admin settings:
- Currency: LKR (Sri Lankan Rupees)
- Symbol: Rs.

## 📊 Step 7: Monitor Your Site

### Free Monitoring Tools:

1. **Vercel Analytics** (Free tier)
   - Built into Vercel
   - Basic analytics

2. **Google Analytics** (Free)
   - Add tracking ID in admin settings
   - Track visitors from Sri Lanka

3. **Uptime Monitoring:**
   - **UptimeRobot** (Free) - https://uptimerobot.com
   - Monitors your site every 5 minutes

## 💡 Cost Optimization Tips

1. **Use Free Tiers First**
   - Vercel: Free forever for personal projects
   - Railway: $5 free credit monthly
   - MongoDB: 512MB free forever

2. **Optimize Images**
   - Use Cloudinary free tier (25GB storage)
   - Compress images before upload

3. **Monitor Usage**
   - Check Railway usage dashboard
   - Upgrade only when needed

4. **Use CDN**
   - Vercel provides free CDN
   - Fast loading in Sri Lanka

## 🚨 Troubleshooting

### Domain Not Working?
- Check DNS propagation: https://www.whatsmydns.net
- Wait 24-48 hours for full propagation
- Verify DNS records are correct

### API Not Connecting?
- Check `ALLOWED_ORIGINS` includes your domain
- Verify Railway URL is correct
- Check Railway logs for errors

### Slow Loading in Sri Lanka?
- MongoDB region should be Mumbai/Singapore
- Vercel CDN should handle this automatically
- Consider Cloudflare for additional caching

## 📞 Support Resources

- **Vercel Docs**: https://vercel.com/docs
- **Railway Docs**: https://docs.railway.app
- **MongoDB Atlas Docs**: https://docs.atlas.mongodb.com
- **Sri Lanka Tech Community**: 
  - Facebook groups for web developers
  - Stack Overflow

## ✅ Final Checklist

Before going live:

- [ ] Domain purchased and configured
- [ ] API deployed on Railway
- [ ] Web app deployed on Vercel
- [ ] Admin app deployed on Vercel
- [ ] MongoDB Atlas cluster created
- [ ] All environment variables set
- [ ] DNS records configured
- [ ] SSL certificates active (automatic)
- [ ] Admin user created
- [ ] Test login works
- [ ] Test product creation
- [ ] Test checkout process
- [ ] Google Analytics added (optional)
- [ ] Remove any test data

## 🎉 You're Live!

Your website should now be accessible at:
- Main site: `https://yourdomain.com`
- Admin: `https://admin.yourdomain.com` (or separate Vercel URL)

**Total Cost: $0-5/month** (just domain registration!)

---

**Need Help?** Check the main deployment guide: `docs/DEPLOYMENT.md`

