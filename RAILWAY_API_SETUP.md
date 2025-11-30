# Railway API Configuration Guide

## ✅ Required Settings for `apps/api`

### 1. Root Directory
```
apps/api
```
**Set this first!** This tells Railway where your API code is located.

---

### 2. Build Command
**Leave empty** or use:
```
npm install
```
Railway auto-detects Node.js and runs `npm install` automatically.

---

### 3. Start Command
```
node server.js
```
This starts your Express.js server.

---

### 4. Watch Paths (Optional but Recommended)
```
/apps/api/**
```
This ensures Railway only redeploys when API code changes, not when web/admin changes.

---

### 5. Healthcheck Path
```
/api/health
```
Railway will check this endpoint to ensure your API is running.

**Note:** Make sure your API has a `/api/health` route that returns `{ "status": "ok" }`

---

### 6. Environment Variables

Go to **Variables** tab and add:

#### Required:
```
PORT=5001
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fashionhub?retryWrites=true&w=majority
JWT_SECRET=your-random-32-character-secret-key
JWT_EXPIRE=7d
```

#### CORS & Security:
```
ALLOWED_ORIGINS=https://your-web-app.vercel.app,https://your-admin-app.vercel.app
FRONTEND_URL=https://your-web-app.vercel.app
ADMIN_URL=https://your-admin-app.vercel.app
```

#### OAuth (if using Google login):
```
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=https://your-railway-url.railway.app/api/auth/google/callback
```

#### Cloudinary (for image uploads):
```
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

#### Email (optional):
```
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

---

### 7. Resource Limits (Recommended)
- **CPU:** 1 vCPU (minimum) or 2 vCPU (for better performance)
- **Memory:** 1 GB (minimum) or 2 GB (for better performance)

Start with 1 vCPU and 1 GB, upgrade if needed.

---

### 8. Restart Policy
- **On Failure:** ✅ Enabled
- **Max restart retries:** 5-10

This ensures your API restarts if it crashes.

---

### 9. Networking
- **Public Networking:** ✅ Enabled
- **Generate Domain:** Click to get your Railway URL

Your API will be accessible at: `https://your-service-name.railway.app`

---

## 🚀 Deployment Steps

1. **Set Root Directory:**
   - Scroll to "Source" section
   - Click "Add Root Directory"
   - Enter: `apps/api`
   - Save

2. **Set Start Command:**
   - Scroll to "Deploy" section
   - Under "Custom Start Command"
   - Enter: `node server.js`
   - Save

3. **Add Environment Variables:**
   - Go to "Variables" tab
   - Add all required variables (see above)
   - Save

4. **Generate Domain:**
   - Go to "Networking" section
   - Click "Generate Domain"
   - Copy the URL (e.g., `https://fashionhub-api-production.up.railway.app`)

5. **Deploy:**
   - Railway will automatically deploy
   - Watch the logs to ensure it starts successfully
   - Test: Visit `https://your-url.railway.app/api/health`

---

## ✅ Verification Checklist

After deployment, verify:

- [ ] Root Directory set to `apps/api`
- [ ] Start Command set to `node server.js`
- [ ] All environment variables added
- [ ] Domain generated and accessible
- [ ] Health check endpoint works: `/api/health`
- [ ] MongoDB connection successful (check logs)
- [ ] API responds to requests

---

## 🔧 Troubleshooting

### API won't start?
- Check logs in Railway dashboard
- Verify `MONGODB_URI` is correct
- Ensure `PORT` is set (Railway auto-assigns, but your code might need it)

### Can't connect to MongoDB?
- Check MongoDB Atlas IP whitelist (add Railway IP or allow all: `0.0.0.0/0`)
- Verify connection string format
- Check MongoDB Atlas network access settings

### CORS errors?
- Verify `ALLOWED_ORIGINS` includes your Vercel URLs
- Check format: `https://url1.com,https://url2.com` (no spaces)

### OAuth not working?
- Update `GOOGLE_CALLBACK_URL` to your Railway URL
- Update Google OAuth settings with Railway callback URL

---

## 📝 Next Steps

After Railway API is deployed:

1. **Update Vercel (Web App):**
   - Add environment variable: `NEXT_PUBLIC_API_URL=https://your-railway-url.railway.app/api`
   - Redeploy

2. **Update Vercel (Admin App):**
   - Add environment variable: `NEXT_PUBLIC_API_URL=https://your-railway-url.railway.app/api`
   - Redeploy

3. **Test Everything:**
   - Test API endpoints
   - Test frontend → API communication
   - Test OAuth login
   - Test file uploads

---

**Your API is now configured correctly! 🎉**

