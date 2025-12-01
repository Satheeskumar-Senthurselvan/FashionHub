const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user._id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Google OAuth Strategy
// Construct callback URL
const getCallbackURL = () => {
  // Use explicit callback URL if provided
  if (process.env.GOOGLE_CALLBACK_URL) {
    return process.env.GOOGLE_CALLBACK_URL;
  }
  
  // For production/Railway, use API_URL or construct from environment
  const isProduction = process.env.NODE_ENV === 'production' || 
                       process.env.RAILWAY_ENVIRONMENT || 
                       process.env.RAILWAY_PUBLIC_DOMAIN ||
                       process.env.VERCEL;
  
  if (isProduction) {
    // Try to get API URL from environment (Railway provides RAILWAY_PUBLIC_DOMAIN)
    const apiUrl = process.env.API_URL || 
                   process.env.RAILWAY_PUBLIC_DOMAIN || 
                   process.env.VERCEL_URL ||
                   process.env.PUBLIC_DOMAIN;
    
    if (apiUrl) {
      // Remove protocol if present and add https
      const cleanUrl = apiUrl.replace(/^https?:\/\//, '');
      return `https://${cleanUrl}/api/auth/google/callback`;
    }
  }
  
  // Development fallback
  const apiPort = process.env.PORT || process.env.API_PORT || '5001';
  const apiHost = process.env.API_HOST || 'localhost';
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  return `${protocol}://${apiHost}:${apiPort}/api/auth/google/callback`;
};

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: getCallbackURL(),
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Check if user already exists with this Google ID
        let user = await User.findOne({ googleId: profile.id });

        if (user) {
          // User exists, return user
          return done(null, user);
        }

        // Check if user exists with this email
        user = await User.findOne({ email: profile.emails[0].value.toLowerCase() });

        if (user) {
          // User exists with this email, link Google account
          user.googleId = profile.id;
          user.profileImage = user.profileImage || profile.photos[0]?.value;
          await user.save();
          return done(null, user);
        }

        // Create new user
        // For OAuth users, we don't set a password (it's optional in the schema)
        user = new User({
          name: profile.displayName || profile.name?.givenName + ' ' + profile.name?.familyName,
          email: profile.emails[0].value.toLowerCase(),
          googleId: profile.id,
          profileImage: profile.photos[0]?.value,
          role: 'customer',
          // Don't set password for OAuth users - it's optional in the schema
        });

        await user.save();
        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);

module.exports = passport;

