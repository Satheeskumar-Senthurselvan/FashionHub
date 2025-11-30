# Production Deployment Checklist

> **🇱🇰 For Sri Lanka deployment on a low budget, see: `docs/LOW_BUDGET_DEPLOYMENT_SRI_LANKA.md`**
> **⚡ Quick deploy guide: `docs/QUICK_DEPLOY_SRI_LANKA.md`**

## ✅ Completed Preparations

### 1. Removed Dummy/Test Data
- ✅ Deleted `test-auth.js` file
- ✅ Seed script disabled in production (requires `ALLOW_SEED=true`)
- ✅ Test user creation disabled in production
- ✅ Removed dummy data from marketing page
- ✅ Removed dummy data from newsletter page
- ✅ Testimonials component returns empty array in production (no dummy data)

### 2. Fixed Hardcoded URLs
- ✅ Updated admin products page to use environment variable for web URL
- ✅ All localhost URLs now use environment variables with production fallbacks
- ✅ Next.js configs updated to conditionally include localhost only in development

### 3. Security Improvements
- ✅ CORS configured to require `ALLOWED_ORIGINS` in production
- ✅ Seed scripts protected from running in production
- ✅ Test user creation blocked in production
- ✅ Security headers configured in Next.js

### 4. Configuration Files
- ✅ Created `vercel.json` for Vercel deployment
- ✅ Updated Next.js configs for production
- ✅ Created deployment guide (`docs/DEPLOYMENT.md`)

## 📋 Pre-Deployment Checklist

### Environment Variables Setup

#### API Server (Railway/Render):
- [ ] `MONGODB_URI` - MongoDB Atlas connection string
- [ ] `JWT_SECRET` - Strong random secret (32+ characters)
- [ ] `JWT_EXPIRE` - Token expiration (e.g., `7d`)
- [ ] `NODE_ENV=production`
- [ ] `ALLOWED_ORIGINS` - Comma-separated list of your domains
- [ ] `FRONTEND_URL` - Your main website URL
- [ ] `ADMIN_URL` - Your admin dashboard URL
- [ ] `GOOGLE_CLIENT_ID` - If using Google OAuth
- [ ] `GOOGLE_CLIENT_SECRET` - If using Google OAuth
- [ ] `GOOGLE_CALLBACK_URL` - Your API URL + `/api/auth/google/callback`
- [ ] `CLOUDINARY_CLOUD_NAME` - If using Cloudinary
- [ ] `CLOUDINARY_API_KEY` - If using Cloudinary
- [ ] `CLOUDINARY_API_SECRET` - If using Cloudinary

#### Web App (Vercel):
- [ ] `NEXT_PUBLIC_API_URL` - Your API server URL
- [ ] `NEXT_PUBLIC_ADMIN_URL` - Your admin dashboard URL
- [ ] `NEXT_PUBLIC_WEB_URL` - Your main website URL
- [ ] `NODE_ENV=production`

#### Admin App (Vercel):
- [ ] `NEXT_PUBLIC_API_URL` - Your API server URL
- [ ] `NEXT_PUBLIC_WEB_URL` - Your main website URL
- [ ] `NODE_ENV=production`

### Database Setup
- [ ] MongoDB Atlas cluster created
- [ ] Database user created with appropriate permissions
- [ ] Connection string obtained
- [ ] Network access configured (IP whitelist or 0.0.0.0/0)
- [ ] Database backups enabled

### Domain Configuration
- [ ] Main domain configured (e.g., `yourdomain.com`)
- [ ] Admin subdomain configured (e.g., `admin.yourdomain.com`)
- [ ] API subdomain configured (e.g., `api.yourdomain.com`)
- [ ] SSL certificates configured (automatic with Vercel)

### Google OAuth (if using)
- [ ] Google Cloud Console project created
- [ ] OAuth 2.0 credentials created
- [ ] Authorized redirect URIs configured:
  - `https://api.yourdomain.com/api/auth/google/callback`
- [ ] Client ID and Secret obtained

### Cloudinary (if using)
- [ ] Cloudinary account created
- [ ] Cloud name, API key, and secret obtained
- [ ] Upload presets configured (optional)

### Initial Setup
- [ ] Admin user created (via API script or manual)
- [ ] Test login works
- [ ] Database connection verified
- [ ] API endpoints responding

## 🚀 Deployment Steps

1. **Deploy API Server**
   - Choose platform (Railway/Render)
   - Set root directory to `apps/api`
   - Configure all environment variables
   - Deploy and test

2. **Deploy Web App**
   - Create Vercel project
   - Set root directory to `apps/web`
   - Configure environment variables
   - Deploy

3. **Deploy Admin App**
   - Create separate Vercel project
   - Set root directory to `apps/admin`
   - Configure environment variables
   - Deploy

4. **Configure Domains**
   - Add custom domains in Vercel
   - Update DNS records
   - Update environment variables with new URLs

5. **Verify Everything**
   - Test main website
   - Test admin dashboard
   - Test API endpoints
   - Test authentication
   - Test image uploads
   - Test OAuth (if configured)

## 🔒 Security Reminders

- ✅ Seed scripts won't run in production (protected)
- ✅ Test user creation disabled in production
- ✅ CORS requires explicit origin allowlist
- ✅ JWT secrets must be strong and unique
- ✅ Never commit `.env` files
- ✅ Use environment variables in hosting platform
- ✅ Enable MongoDB authentication
- ✅ Use strong database passwords
- ✅ Configure IP whitelisting for MongoDB (if possible)

## 📝 Post-Deployment

- [ ] Remove any test/dummy data from database
- [ ] Verify no console.log statements exposing sensitive data
- [ ] Set up monitoring (Vercel Analytics, Sentry, etc.)
- [ ] Configure error tracking
- [ ] Set up database backups
- [ ] Test all critical user flows
- [ ] Verify SEO settings
- [ ] Test mobile responsiveness
- [ ] Verify payment processing (if applicable)
- [ ] Test email functionality (if applicable)

## 🐛 Troubleshooting

### Common Issues:

1. **CORS Errors**
   - Check `ALLOWED_ORIGINS` includes all your domains
   - Verify no trailing slashes in URLs
   - Check API server logs

2. **Authentication Failures**
   - Verify `JWT_SECRET` matches across services
   - Check token expiration settings
   - Verify OAuth callback URLs match exactly

3. **Database Connection Issues**
   - Verify MongoDB connection string
   - Check network access settings
   - Verify database user permissions

4. **Build Failures**
   - Check Node.js version (18+)
   - Verify all dependencies installed
   - Check build logs for specific errors

5. **Image Upload Issues**
   - Verify Cloudinary credentials
   - Check image domain settings
   - Verify CORS allows Cloudinary

## 📚 Documentation

- See `docs/DEPLOYMENT.md` for detailed deployment instructions
- See `docs/QUICK_START.md` for development setup
- See `docs/SECURITY_IMPLEMENTATION_GUIDE.md` for security details

