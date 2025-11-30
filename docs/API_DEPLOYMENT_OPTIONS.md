# API Deployment Options - FashionHub

## ❌ Why NOT Vercel for API?

Your `apps/api` is a **traditional Express.js server** that:
- ✅ Runs as a **long-running process** (needs to stay alive)
- ✅ Maintains **persistent MongoDB connections**
- ✅ Handles **file uploads** (multer)
- ✅ Uses **OAuth callbacks** (needs consistent URLs)
- ✅ Has **background processes** and **scheduled tasks**

**Vercel is designed for:**
- Serverless functions (short-lived, stateless)
- Next.js API routes
- Static site hosting

**Vercel limitations:**
- ⚠️ 10-second execution limit (Hobby plan)
- ⚠️ 60-second execution limit (Pro plan)
- ⚠️ Cold starts (slow first request)
- ⚠️ No persistent connections
- ⚠️ Stateless functions only

---

## ✅ Recommended: Railway (Best for Your API)

### Why Railway?
- ✅ **Perfect for Express.js** - Designed for Node.js apps
- ✅ **Persistent connections** - MongoDB stays connected
- ✅ **File uploads** - Works with multer
- ✅ **OAuth callbacks** - Consistent URLs
- ✅ **Free tier** - $5 credit/month
- ✅ **Easy setup** - Connect GitHub, deploy
- ✅ **Auto-deploy** - Deploys on git push
- ✅ **Environment variables** - Easy management
- ✅ **Logs** - Built-in logging

### Railway Deployment Steps

1. **Sign Up**
   - Go to: https://railway.app
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your FashionHub repository

3. **Configure Service**
   ```
   Root Directory: apps/api
   Build Command: (leave empty - Railway auto-detects)
   Start Command: node server.js
   ```

4. **Environment Variables**
   ```
   MONGODB_URI=your-mongodb-atlas-connection-string
   JWT_SECRET=your-secret-key
   PORT=5001
   NODE_ENV=production
   
   # CORS & Security
   ALLOWED_ORIGINS=https://fashionhub.com,https://admin.fashionhub.com
   FRONTEND_URL=https://fashionhub.com
   
   # OAuth
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   GOOGLE_CALLBACK_URL=https://your-api.railway.app/api/auth/google/callback
   
   # Cloudinary (for image uploads)
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   
   # Email (optional)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ```

5. **Deploy**
   - Railway automatically detects Node.js
   - Builds and deploys your API
   - Provides a URL like: `https://your-api.railway.app`

6. **Custom Domain (Optional)**
   - Go to Settings → Domains
   - Add custom domain: `api.fashionhub.com`
   - Update DNS records

---

## ✅ Alternative: Render

### Why Render?
- ✅ **Free tier** - 750 hours/month
- ✅ **Good for Express.js**
- ✅ **Auto-deploy from GitHub**
- ⚠️ **Sleeps after 15 min inactivity** (free tier)
- ⚠️ **Slower cold starts**

### Render Deployment Steps

1. **Sign Up**
   - Go to: https://render.com
   - Sign up with GitHub

2. **Create Web Service**
   - Click "New" → "Web Service"
   - Connect your GitHub repo

3. **Configure**
   ```
   Name: fashionhub-api
   Environment: Node
   Build Command: cd apps/api && npm install
   Start Command: cd apps/api && node server.js
   Root Directory: apps/api
   ```

4. **Environment Variables**
   - Same as Railway (see above)

5. **Deploy**
   - Render builds and deploys
   - URL: `https://your-api.onrender.com`

---

## ✅ Alternative: DigitalOcean App Platform

### Why DigitalOcean?
- ✅ **Good performance**
- ✅ **Persistent connections**
- ✅ **No cold starts**
- ⚠️ **Paid** - Starts at $5/month

---

## ✅ Alternative: Heroku

### Why Heroku?
- ✅ **Easy deployment**
- ✅ **Good for Express.js**
- ⚠️ **Paid** - Starts at $7/month
- ⚠️ **No free tier** (discontinued)

---

## 📊 Comparison Table

| Platform | Free Tier | Best For | Cold Starts | Setup Difficulty |
|----------|-----------|----------|-------------|------------------|
| **Railway** | ✅ $5/month credit | Express.js APIs | ❌ None | ⭐ Easy |
| **Render** | ✅ 750 hrs/month | Small projects | ⚠️ Yes (15min sleep) | ⭐ Easy |
| **DigitalOcean** | ❌ Paid | Production | ❌ None | ⭐⭐ Medium |
| **Heroku** | ❌ Paid | Legacy apps | ❌ None | ⭐ Easy |
| **Vercel** | ✅ Free | Serverless/Next.js | ⚠️ Yes | ⭐ Easy |

---

## 🎯 Recommendation

**Use Railway for your API** because:
1. ✅ Perfect fit for Express.js
2. ✅ Free tier with $5 credit
3. ✅ No cold starts
4. ✅ Persistent MongoDB connections
5. ✅ Easy setup
6. ✅ Auto-deploy from GitHub

**Deployment Time:** ~10 minutes

---

## 📝 Quick Railway Setup

```bash
# 1. Go to railway.app
# 2. New Project → Deploy from GitHub
# 3. Select your repo
# 4. Set Root Directory: apps/api
# 5. Add environment variables
# 6. Deploy!
```

**That's it!** Railway handles everything else.

---

## 🔗 Next Steps

After deploying to Railway:
1. Update `NEXT_PUBLIC_API_URL` in Vercel (web app) to your Railway URL
2. Update `ALLOWED_ORIGINS` in Railway to include your Vercel domains
3. Test API endpoints
4. Set up custom domain (optional)

---

**Your API is ready to deploy on Railway! 🚀**

