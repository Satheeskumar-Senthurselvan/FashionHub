# Deployment Guide for Vercel

This guide will help you deploy your FashionHub website to Vercel.

## Prerequisites

1. **MongoDB Database**: Set up MongoDB Atlas (free tier available)
2. **Backend API**: Deploy API server separately (Railway, Render, or similar)
3. **Domain Names** (optional but recommended):
   - Main website: `yourdomain.com`
   - Admin dashboard: `admin.yourdomain.com` (or separate domain)
   - API: `api.yourdomain.com` (or subdomain)

## Step 1: Deploy Backend API

### Option A: Railway (Recommended)

1. Go to [Railway.app](https://railway.app)
2. Create new project from GitHub repo
3. Select `apps/api` as the root directory
4. Add environment variables:
   ```
   PORT=5001
   NODE_ENV=production
   MONGODB_URI=your-mongodb-atlas-connection-string
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRE=7d
   ALLOWED_ORIGINS=https://yourdomain.com,https://admin.yourdomain.com
   FRONTEND_URL=https://yourdomain.com
   ADMIN_URL=https://admin.yourdomain.com
   GOOGLE_CLIENT_ID=your-google-client-id (if using OAuth)
   GOOGLE_CLIENT_SECRET=your-google-client-secret (if using OAuth)
   GOOGLE_CALLBACK_URL=https://api.yourdomain.com/api/auth/google/callback
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```
5. Deploy and note the generated URL

### Option B: Render

1. Go to [Render.com](https://render.com)
2. Create new Web Service from GitHub repo
3. Set root directory to `apps/api`
4. Add the same environment variables as above
5. Deploy

## Step 2: Deploy Frontend Apps to Vercel

### Deploy Main Website (apps/web)

1. Go to [Vercel](https://vercel.com)
2. Import your GitHub repository
3. Configure project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `apps/web`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
4. Add Environment Variables:
   ```
   NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
   NEXT_PUBLIC_ADMIN_URL=https://admin.yourdomain.com
   NEXT_PUBLIC_WEB_URL=https://yourdomain.com
   NODE_ENV=production
   ```
5. Deploy

### Deploy Admin Dashboard (apps/admin)

1. Create a new project in Vercel
2. Import the same GitHub repository
3. Configure project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `apps/admin`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
4. Add Environment Variables:
   ```
   NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
   NEXT_PUBLIC_WEB_URL=https://yourdomain.com
   NODE_ENV=production
   ```
5. Deploy

## Step 3: Configure Custom Domains

### In Vercel:

1. Go to your project settings
2. Navigate to "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

### Update Environment Variables:

After setting up domains, update:
- `ALLOWED_ORIGINS` in API to include your production domains
- `FRONTEND_URL` in API to your main website URL
- `GOOGLE_CALLBACK_URL` in API to your API URL + callback path

## Step 4: Create Admin User

After deployment, create your first admin user:

1. SSH into your API server or use Railway/Render console
2. Run:
   ```bash
   cd apps/api
   npm run create-admin
   ```
   Or manually create via API registration and update role in database.

## Step 5: Verify Deployment

1. ✅ Main website loads correctly
2. ✅ Admin dashboard accessible
3. ✅ API endpoints responding
4. ✅ Authentication working
5. ✅ Images loading (Cloudinary configured)
6. ✅ OAuth working (if configured)
7. ✅ Database connections working

## Important Security Notes

1. **Never commit `.env` files** - Use environment variables in hosting platform
2. **Seed scripts are disabled in production** - They won't run unless `ALLOW_SEED=true`
3. **Test user creation is disabled in production** - For security
4. **CORS is configured** - Only allowlisted origins can access API
5. **JWT_SECRET must be strong** - Use a long random string

## Environment Variables Checklist

### API Server:
- [ ] `MONGODB_URI` - MongoDB connection string
- [ ] `JWT_SECRET` - Strong random secret
- [ ] `ALLOWED_ORIGINS` - Comma-separated list of allowed origins
- [ ] `FRONTEND_URL` - Main website URL
- [ ] `CLOUDINARY_*` - Cloudinary credentials (if using)
- [ ] `GOOGLE_*` - Google OAuth credentials (if using)

### Web App:
- [ ] `NEXT_PUBLIC_API_URL` - API server URL
- [ ] `NEXT_PUBLIC_ADMIN_URL` - Admin dashboard URL
- [ ] `NEXT_PUBLIC_WEB_URL` - Main website URL

### Admin App:
- [ ] `NEXT_PUBLIC_API_URL` - API server URL
- [ ] `NEXT_PUBLIC_WEB_URL` - Main website URL

## Troubleshooting

### API Connection Issues
- Check `ALLOWED_ORIGINS` includes your frontend URLs
- Verify CORS settings in API middleware
- Check API server logs

### Authentication Issues
- Verify JWT_SECRET matches across all services
- Check token expiration settings
- Verify OAuth callback URLs match exactly

### Image Upload Issues
- Verify Cloudinary credentials
- Check image domain settings in Next.js config
- Ensure CORS allows Cloudinary domains

### Build Failures
- Check Node.js version (should be 18+)
- Verify all dependencies installed
- Check build logs for specific errors

## Post-Deployment

1. **Remove dummy data**: Ensure no test/dummy data in production database
2. **Set up monitoring**: Use Vercel Analytics, Sentry, or similar
3. **Configure backups**: Set up MongoDB Atlas backups
4. **Set up CI/CD**: Automate deployments from main branch
5. **SSL Certificates**: Vercel handles this automatically

## Support

For issues, check:
- Vercel deployment logs
- API server logs
- Browser console for frontend errors
- Network tab for API call failures

