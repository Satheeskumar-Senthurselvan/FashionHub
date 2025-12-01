# Google OAuth Production Setup Guide

This guide will help you configure Google OAuth for production on Railway.

## Problem

In production, Google OAuth redirects to `localhost` instead of your production URL because the callback URL is hardcoded.

## Solution

### Step 1: Set Environment Variables in Railway

Add these environment variables to your Railway API service:

#### Required Variables:

```env
# Your production API URL (Railway auto-provides this)
# Or set manually:
API_URL=https://clothing-shopapi-production.up.railway.app

# Your production frontend URL
FRONTEND_URL=https://your-frontend-domain.com

# Google OAuth (if not already set)
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# Optional: Explicit callback URL (if auto-detection doesn't work)
GOOGLE_CALLBACK_URL=https://clothing-shopapi-production.up.railway.app/api/auth/google/callback
```

#### Railway Auto-Detection

The code will automatically detect Railway environment variables:
- `RAILWAY_PUBLIC_DOMAIN` - Automatically set by Railway
- `RAILWAY_ENVIRONMENT` - Automatically set by Railway

### Step 2: Update Google OAuth Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** → **Credentials**
3. Find your OAuth 2.0 Client ID
4. Click **Edit**
5. Add these **Authorized redirect URIs**:

```
https://clothing-shopapi-production.up.railway.app/api/auth/google/callback
```

6. If you have a frontend domain, also add:
```
https://your-frontend-domain.com/auth/callback
```

7. Click **Save**

### Step 3: Verify Environment Variables

Check your Railway logs when the API starts. You should see:
```
🔗 Production callback URL: https://clothing-shopapi-production.up.railway.app/api/auth/google/callback
```

### Step 4: Test

1. Deploy your changes to Railway
2. Try logging in with Google on your production site
3. It should redirect to your production frontend, not localhost

## Troubleshooting

### Issue: Still redirecting to localhost

**Solution**: 
1. Check Railway environment variables are set correctly
2. Make sure `FRONTEND_URL` is set to your production frontend URL
3. Verify `GOOGLE_CALLBACK_URL` matches what's in Google Console
4. Check Railway logs for the callback URL being used

### Issue: "redirect_uri_mismatch" error

**Solution**:
1. The callback URL in your code must exactly match Google Console
2. Check Railway logs to see what callback URL is being used
3. Update Google Console with that exact URL
4. Make sure there are no trailing slashes or extra characters

### Issue: Redirects to wrong frontend URL

**Solution**:
1. Set `FRONTEND_URL` environment variable in Railway
2. Or set `NEXT_PUBLIC_FRONTEND_URL` if your frontend needs it
3. Make sure it's the full URL with `https://`

## Environment Variables Reference

| Variable | Description | Example | Required |
|----------|-------------|---------|----------|
| `FRONTEND_URL` | Your production frontend URL | `https://yourdomain.com` | Yes |
| `GOOGLE_CALLBACK_URL` | Explicit OAuth callback URL | `https://api.yourdomain.com/api/auth/google/callback` | Optional* |
| `API_URL` | Your production API URL | `https://api.yourdomain.com` | Optional* |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | `123...apps.googleusercontent.com` | Yes |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | `GOCSPX-...` | Yes |

*Optional if Railway auto-detection works (uses `RAILWAY_PUBLIC_DOMAIN`)

## Quick Setup Checklist

- [ ] Set `FRONTEND_URL` in Railway to your production frontend URL
- [ ] Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in Railway
- [ ] Add production callback URL to Google OAuth Console
- [ ] Deploy changes to Railway
- [ ] Check Railway logs for callback URL confirmation
- [ ] Test Google login on production

## Example Railway Environment Variables

```
FRONTEND_URL=https://your-frontend.railway.app
GOOGLE_CLIENT_ID=423655312032-e75o51si8rq6kb87unvadcegsb0ctvbo.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your-secret-here
GOOGLE_CALLBACK_URL=https://clothing-shopapi-production.up.railway.app/api/auth/google/callback
```

## Notes

- Railway automatically provides `RAILWAY_PUBLIC_DOMAIN` - the code will use this if available
- Always use `https://` in production URLs
- The callback URL must exactly match what's in Google Console
- After changing Google Console settings, it may take a few minutes to propagate

