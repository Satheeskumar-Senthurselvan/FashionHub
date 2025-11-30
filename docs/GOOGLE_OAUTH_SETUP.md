# Google OAuth Setup Guide

This guide explains how to set up Google OAuth login for your clothing shop website.

## Prerequisites

1. A Google Cloud Platform account
2. Access to Google Cloud Console

## Step 1: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth client ID**
5. If prompted, configure the OAuth consent screen:
   - Choose **External** user type
   - Fill in the required information (App name, User support email, Developer contact)
   - Add scopes: `email` and `profile`
   - Add test users if needed
6. Create OAuth client ID:
   - Application type: **Web application**
   - Name: "Clothing Shop OAuth"
   - Authorized JavaScript origins:
     - `http://localhost:5000` (for development)
     - `https://yourdomain.com` (for production)
   - Authorized redirect URIs:
     - `http://localhost:5000/api/auth/google/callback` (for development - MUST match exactly)
     - `https://yourdomain.com/api/auth/google/callback` (for production - MUST match exactly)
     
   **IMPORTANT:** The callback URL must match EXACTLY what you configure in Google Console. 
   - If your API runs on port 5000, use: `http://localhost:5000/api/auth/google/callback`
   - If your API runs on a different port, adjust accordingly
   - The path `/api/auth/google/callback` must match exactly
7. Copy the **Client ID** and **Client Secret**

## Step 2: Configure Environment Variables

Add the following environment variables to your `.env` file in the `apps/api` directory:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=/api/auth/google/callback

# Frontend URL (for OAuth redirect)
FRONTEND_URL=http://localhost:3000
```

For production, update these values:

```env
GOOGLE_CLIENT_ID=your_production_client_id
GOOGLE_CLIENT_SECRET=your_production_client_secret
GOOGLE_CALLBACK_URL=https://yourdomain.com/api/auth/google/callback
FRONTEND_URL=https://yourdomain.com
```

## Step 3: Update Frontend Environment Variables

In your `apps/web/.env.local` file, ensure you have:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

For production:

```env
NEXT_PUBLIC_API_URL=https://yourdomain.com/api
```

## Step 4: Test the Integration

1. Start your backend server:
   ```bash
   cd apps/api
   npm run dev
   ```

2. Start your frontend server:
   ```bash
   cd apps/web
   npm run dev
   ```

3. Navigate to the login page
4. Click "Continue with Google"
5. You should be redirected to Google's login page
6. After authentication, you'll be redirected back to your app

## How It Works

1. User clicks "Continue with Google" button
2. User is redirected to Google OAuth consent screen
3. After approval, Google redirects to `/api/auth/google/callback`
4. Backend creates or updates user account with Google profile data
5. Backend generates JWT token
6. User is redirected to frontend callback page with token
7. Frontend stores token and user data, then redirects to home page

## User Account Creation

- If user doesn't exist: A new account is created with Google profile data
- If user exists with same email: Google account is linked to existing account
- If user exists with Google ID: User is logged in directly

## Security Notes

- OAuth users don't need passwords
- Google profile image is automatically set as profile image
- All OAuth logins are logged in the activity log
- Users can still use email/password login even if they signed up with Google

## Troubleshooting

### "redirect_uri_mismatch" Error
- Ensure the redirect URI in Google Console matches exactly: `/api/auth/google/callback`
- Check that your `GOOGLE_CALLBACK_URL` environment variable is correct

### "invalid_client" Error
- Verify your `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are correct
- Make sure there are no extra spaces in the environment variables

### OAuth Callback Not Working
- Check that your backend server is accessible at the callback URL
- Verify CORS settings allow requests from your frontend domain
- Check server logs for detailed error messages

