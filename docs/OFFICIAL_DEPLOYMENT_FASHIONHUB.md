# Official Deployment Guide - FashionHub.com

Complete step-by-step guide to deploy FashionHub.com officially.

## 🎯 Overview

This guide will help you:
1. Register `fashionhub.com` domain
2. Deploy backend API
3. Deploy frontend website
4. Deploy admin dashboard
5. Connect domain and go live

**Estimated Time:** 1-2 hours  
**Cost:** ~$10-15/year (just domain)

---

## Step 1: Register FashionHub.com Domain

### Option A: Namecheap (Recommended)

1. **Go to Namecheap**
   - Visit: https://www.namecheap.com
   - Search for: `fashionhub.com`
   - Check availability

2. **Purchase Domain**
   - If available: Add to cart and checkout
   - Cost: ~$10-15/year
   - Payment: Credit card or PayPal
   - Enable "WhoisGuard" (free for first year, protects your privacy)

3. **Account Setup**
   - Create Namecheap account
   - Complete purchase
   - Domain will be in your account

### Option B: Cloudflare Registrar (Cheapest)

1. **Go to Cloudflare**
   - Visit: https://www.cloudflare.com/products/registrar
   - Search for: `fashionhub.com`
   - Purchase at cost price (~$8-10/year)

### Option C: Google Domains (Simple)

1. **Go to Google Domains**
   - Visit: https://domains.google
   - Search and purchase
   - Cost: ~$12/year

**Recommendation:** Use **Namecheap** - best balance of price, features, and support.

---

## Step 2: Set Up MongoDB Database

### Create MongoDB Atlas Account

1. **Sign Up**
   - Go to: https://www.mongodb.com/cloud/atlas
   - Click "Try Free"
   - Sign up with email or Google

2. **Create Free Cluster**
   ```
   a. Click "Build a Database"
   b. Choose "FREE" (M0) tier
   c. Cloud Provider: AWS
   d. Region: Mumbai (closest to Sri Lanka) or Singapore
   e. Cluster Name: fashionhub-cluster
   f. Click "Create"
   ```

3. **Create Database User**
   ```
   a. Username: fashionhub_admin (or your choice)
   b. Password: Generate strong password (save it!)
   c. Database User Privileges: Atlas admin
   d. Click "Create User"
   ```

4. **Configure Network Access**
   ```
   a. Click "Network Access"
   b. Click "Add IP Address"
   c. Click "Allow Access from Anywhere" (0.0.0.0/0)
     - This allows Railway to connect
   d. Click "Confirm"
   ```

5. **Get Connection String**
   ```
   a. Click "Database" → "Connect"
   b. Choose "Connect your application"
   c. Driver: Node.js, Version: 5.5 or later
   d. Copy the connection string
   e. Replace <password> with your database password
   f. Replace <dbname> with: fashionhub
   
   Example:
   mongodb+srv://fashionhub_admin:YOUR_PASSWORD@fashionhub-cluster.xxxxx.mongodb.net/fashionhub?retryWrites=true&w=majority
   ```

**Save this connection string - you'll need it for Railway!**

---

## Step 3: Deploy Backend API (Railway)

### Create Railway Account

1. **Sign Up**
   - Go to: https://railway.app
   - Click "Start a New Project"
   - Sign up with GitHub (recommended)

2. **Deploy API**
   ```
   a. Click "New Project"
   b. Select "Deploy from GitHub repo"
   c. Authorize Railway to access your GitHub
   d. Select your FashionHub repository
   e. Railway will detect it's a Node.js project
   ```

3. **Configure Project**
   ```
   a. Click on the deployed service
   b. Go to "Settings"
   c. Set Root Directory: apps/api
   d. Save
   ```

4. **Add Environment Variables**
   ```
   Go to "Variables" tab and add:
   
   PORT=5001
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://fashionhub_admin:YOUR_PASSWORD@fashionhub-cluster.xxxxx.mongodb.net/fashionhub?retryWrites=true&w=majority
   
   JWT_SECRET=GENERATE_A_RANDOM_32_CHARACTER_STRING_HERE
   (Use: openssl rand -base64 32 or https://randomkeygen.com/)
   
   JWT_EXPIRE=7d
   
   ALLOWED_ORIGINS=https://fashionhub.com,https://www.fashionhub.com,https://admin.fashionhub.com
   
   FRONTEND_URL=https://fashionhub.com
   ADMIN_URL=https://admin.fashionhub.com
   
   GOOGLE_CLIENT_ID=your-google-client-id (if using OAuth - optional)
   GOOGLE_CLIENT_SECRET=your-google-client-secret (if using OAuth - optional)
   GOOGLE_CALLBACK_URL=https://your-railway-url.railway.app/api/auth/google/callback
   
   CLOUDINARY_CLOUD_NAME=your-cloud-name (if using Cloudinary - optional)
   CLOUDINARY_API_KEY=your-api-key (optional)
   CLOUDINARY_API_SECRET=your-api-secret (optional)
   ```

5. **Get Your API URL**
   ```
   a. Railway will deploy automatically
   b. Go to "Settings" → "Domains"
   c. Railway provides a default domain like: 
      https://fashionhub-api-production.up.railway.app
   d. Copy this URL - you'll need it for Vercel
   ```

6. **Test API**
   ```
   Visit: https://your-railway-url.railway.app/api/health
   Should return: { "status": "ok" }
   ```

---

## Step 4: Deploy Frontend Website (Vercel)

### Create Vercel Account

1. **Sign Up**
   - Go to: https://vercel.com
   - Click "Sign Up"
   - Sign up with GitHub (recommended)

2. **Deploy Web App**
   ```
   a. Click "Add New..." → "Project"
   b. Import your GitHub repository
   c. Select your FashionHub repository
   d. Configure Project:
      - Framework Preset: Next.js (auto-detected)
      - Root Directory: apps/web ⚠️ IMPORTANT: Set this!
      - Build Command: npm run build (auto)
      - Output Directory: .next (auto)
      - Install Command: npm install (auto)
      - ⚠️ Vercel will auto-detect monorepo and install workspace dependencies
   e. Click "Deploy"
   
   Note: Vercel automatically handles:
   - Installing root dependencies
   - Installing workspace packages (@clothing-shop/ui, utils, types)
   - Building shared packages
   - Your next.config.js transpilePackages handles the rest
   ```

3. **Add Environment Variables**
   ```
   After deployment, go to:
   Settings → Environment Variables
   
   Add these:
   
   NEXT_PUBLIC_API_URL=https://your-railway-url.railway.app/api
   (Replace with your actual Railway URL)
   
   NEXT_PUBLIC_ADMIN_URL=https://admin.fashionhub.com
   (We'll set this up next)
   
   NEXT_PUBLIC_WEB_URL=https://fashionhub.com
   
   NODE_ENV=production
   ```

4. **Redeploy**
   ```
   After adding environment variables:
   - Go to "Deployments" tab
   - Click "..." on latest deployment
   - Click "Redeploy"
   ```

5. **Note Your Vercel URL**
   ```
   Vercel provides: https://fashionhub-web.vercel.app
   (You'll use this temporarily until domain is connected)
   ```

---

## Step 5: Deploy Admin Dashboard (Vercel - Separate Project)

1. **Create New Project in Vercel**
   ```
   a. Click "Add New..." → "Project"
   b. Import same GitHub repository
   c. Configure:
      - Root Directory: apps/admin ⚠️ IMPORTANT: Set this!
      - Framework: Next.js
      - Build Command: npm run build (auto)
      - Output Directory: .next (auto)
      - Install Command: npm install (auto)
   d. Click "Deploy"
   
   Note: Same monorepo handling as web app
   ```

2. **Add Environment Variables**
   ```
   Settings → Environment Variables:
   
   NEXT_PUBLIC_API_URL=https://your-railway-url.railway.app/api
   
   NEXT_PUBLIC_WEB_URL=https://fashionhub.com
   
   NODE_ENV=production
   ```

3. **Redeploy**
   ```
   Redeploy after adding environment variables
   ```

4. **Note Admin URL**
   ```
   Vercel provides: https://fashionhub-admin.vercel.app
   ```

---

## Step 6: Connect Domain to Vercel

### For Main Website (fashionhub.com)

1. **In Vercel Dashboard (Web App Project)**
   ```
   a. Go to your web app project
   b. Click "Settings" → "Domains"
   c. Click "Add Domain"
   d. Enter: fashionhub.com
   e. Click "Add"
   ```

2. **Configure DNS at Namecheap**
   ```
   a. Go to Namecheap.com
   b. Login → Domain List → Manage (fashionhub.com)
   c. Go to "Advanced DNS" tab
   d. Add these records:
   
   Type: A Record
   Host: @
   Value: 76.76.21.21
   TTL: Automatic
   
   Type: CNAME Record
   Host: www
   Value: cname.vercel-dns.com
   TTL: Automatic
   
   e. Save all changes
   ```

3. **Wait for DNS Propagation**
   ```
   - Usually takes 5 minutes to 24 hours
   - Check status: https://www.whatsmydns.net
   - Search for: fashionhub.com
   - Vercel will show "Valid Configuration" when ready
   ```

4. **SSL Certificate**
   ```
   - Vercel automatically provisions SSL
   - Takes 5-10 minutes after DNS is configured
   - Your site will be: https://fashionhub.com
   ```

### For Admin Dashboard (admin.fashionhub.com)

1. **In Vercel Dashboard (Admin App Project)**
   ```
   a. Go to admin app project
   b. Settings → Domains
   c. Add Domain: admin.fashionhub.com
   ```

2. **Configure DNS at Namecheap**
   ```
   Add CNAME record:
   
   Type: CNAME Record
   Host: admin
   Value: cname.vercel-dns.com
   TTL: Automatic
   ```

3. **Wait for DNS**
   ```
   Same process - wait 5 minutes to 24 hours
   ```

### Update Railway Environment Variables

After domains are connected, update Railway:

```
Go to Railway → Your API Project → Variables

Update:
ALLOWED_ORIGINS=https://fashionhub.com,https://www.fashionhub.com,https://admin.fashionhub.com

FRONTEND_URL=https://fashionhub.com
ADMIN_URL=https://admin.fashionhub.com
```

Redeploy Railway after updating.

---

## Step 7: Create Admin User

### Option A: Via Railway Console (Recommended)

1. **Open Railway Console**
   ```
   a. Go to Railway dashboard
   b. Click on your API project
   c. Click "View Logs" or "Open Terminal"
   ```

2. **Run Admin Creation Script**
   ```bash
   cd apps/api
   npm run create-admin
   ```
   
   Or manually:
   ```bash
   node scripts/createAdmin.js admin@fashionhub.com yourpassword "Admin Name"
   ```

### Option B: Via MongoDB Atlas

1. **Go to MongoDB Atlas**
   ```
   a. Browse Collections → fashionhub database
   b. Click "users" collection
   c. Click "Insert Document"
   ```

2. **Create Admin User Document**
   ```json
   {
     "name": "Admin Name",
     "email": "admin@fashionhub.com",
     "password": "$2a$10$hashedpassword...",
     "role": "admin",
     "createdAt": "2024-01-01T00:00:00.000Z"
   }
   ```
   
   **Note:** Password must be bcrypt hashed. Use online tool or create via API first.

### Option C: Register and Update

1. **Register Normally**
   ```
   a. Go to https://fashionhub.com/register
   b. Create account with your email
   ```

2. **Update Role in MongoDB**
   ```
   a. Go to MongoDB Atlas
   b. Find your user document
   c. Edit: Change "role" from "customer" to "admin"
   d. Save
   ```

---

## Step 8: Verify Everything Works

### Test Checklist

- [ ] **Main Website**
  - Visit: https://fashionhub.com
  - Should load without errors
  - Test product browsing
  - Test cart functionality

- [ ] **Admin Dashboard**
  - Visit: https://admin.fashionhub.com
  - Login with admin credentials
  - Should access admin panel

- [ ] **API Endpoints**
  - Visit: https://your-railway-url.railway.app/api/products
  - Should return products (or empty array)
  - Test: https://your-railway-url.railway.app/api/health

- [ ] **Authentication**
  - Register new user
  - Login works
  - Logout works

- [ ] **Admin Functions**
  - Create product
  - Edit product
  - View orders
  - Access all admin features

---

## Step 9: Final Configuration

### Update Admin Settings

1. **Login to Admin Dashboard**
   ```
   https://admin.fashionhub.com
   ```

2. **Go to Settings**
   ```
   Configure:
   - Site Title: FashionHub
   - Site Description: Your description
   - Logo URL: Upload to Cloudinary and add URL
   - Contact Email: your-email@fashionhub.com
   - Currency: LKR (for Sri Lanka)
   - Currency Symbol: Rs.
   ```

### Set Up Google Analytics (Optional)

1. **Create Google Analytics Account**
   - Go to: https://analytics.google.com
   - Create property for fashionhub.com

2. **Get Tracking ID**
   - Copy your GA4 Measurement ID (G-XXXXXXXXXX)

3. **Add to Admin Settings**
   - Go to Admin → Settings → Advanced
   - Paste Google Analytics ID
   - Save

### Set Up Cloudinary (For Image Uploads)

1. **Create Cloudinary Account**
   - Go to: https://cloudinary.com
   - Sign up (free tier available)

2. **Get Credentials**
   - Cloud Name
   - API Key
   - API Secret

3. **Add to Railway**
   ```
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```

---

## 🎉 You're Live!

Your website is now officially deployed at:
- **Main Site:** https://fashionhub.com
- **Admin:** https://admin.fashionhub.com
- **API:** https://your-railway-url.railway.app

---

## 📊 Monitoring & Maintenance

### Free Monitoring Tools

1. **Vercel Analytics**
   - Built into Vercel dashboard
   - View traffic, performance

2. **Google Analytics**
   - Track visitors, conversions
   - Free forever

3. **Uptime Monitoring**
   - UptimeRobot.com (free)
   - Monitors site every 5 minutes
   - Email alerts if down

### Regular Maintenance

- **Weekly:** Check for errors in Vercel/Railway logs
- **Monthly:** Review analytics, update products
- **Quarterly:** Review costs, optimize performance

---

## 🚨 Troubleshooting

### Domain Not Working?
- Check DNS propagation: https://www.whatsmydns.net
- Wait up to 24-48 hours
- Verify DNS records match Vercel instructions

### API Connection Errors?
- Check `ALLOWED_ORIGINS` in Railway includes your domain
- Verify Railway URL is correct in Vercel env vars
- Check Railway logs for errors

### Can't Login to Admin?
- Verify admin user exists in MongoDB
- Check user role is "admin" not "customer"
- Try creating new admin user

### Images Not Loading?
- Verify Cloudinary credentials in Railway
- Check image URLs in database
- Verify CORS allows Cloudinary domains

---

## 📞 Support

- **Vercel Docs:** https://vercel.com/docs
- **Railway Docs:** https://docs.railway.app
- **MongoDB Docs:** https://docs.atlas.mongodb.com
- **Namecheap Support:** https://www.namecheap.com/support

---

## ✅ Final Checklist

Before going live:
- [ ] Domain registered and connected
- [ ] API deployed on Railway
- [ ] Web app deployed on Vercel
- [ ] Admin app deployed on Vercel
- [ ] MongoDB Atlas configured
- [ ] All environment variables set
- [ ] DNS records configured
- [ ] SSL certificates active
- [ ] Admin user created
- [ ] Tested all functionality
- [ ] Google Analytics added (optional)
- [ ] Cloudinary configured (optional)
- [ ] Removed all test data

**Congratulations! FashionHub.com is now live! 🚀**

