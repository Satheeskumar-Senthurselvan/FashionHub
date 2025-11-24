// Test route to verify OAuth callback is accessible
// This can be removed after testing
const express = require('express');
const router = express.Router();

router.get('/test-oauth', (req, res) => {
  const apiPort = process.env.PORT || process.env.API_PORT || '5001';
  const defaultCallback = `http://localhost:${apiPort}/api/auth/google/callback`;
  
  res.json({ 
    message: 'OAuth test route is accessible',
    callbackUrl: process.env.GOOGLE_CALLBACK_URL || defaultCallback,
    timestamp: new Date().toISOString(),
    serverPort: apiPort,
    env: {
      GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ? 'Set' : 'Not set',
      GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ? 'Set' : 'Not set',
      GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL || 'Not set (using default)',
      PORT: process.env.PORT || 'Not set (using default 5001)',
    },
    instructions: {
      step1: 'Copy the callbackUrl value above',
      step2: 'Go to Google Cloud Console → Credentials → OAuth 2.0 Client ID',
      step3: 'Add the callbackUrl to "Authorized redirect URIs"',
      step4: 'Make sure it matches EXACTLY (including http:// and port number)',
    }
  });
});

// Test callback route to see if it's accessible
router.get('/test-callback', (req, res) => {
  res.json({
    message: 'Callback route is accessible',
    query: req.query,
    path: req.path,
    url: req.url,
    originalUrl: req.originalUrl,
  });
});

// Get the actual callback URL that Passport is using
router.get('/passport-config', (req, res) => {
  const passport = require('../utils/passport');
  const strategies = passport._strategies;
  const googleStrategy = strategies && strategies.google;
  
  let callbackURL = 'Not found';
  if (googleStrategy) {
    try {
      // Try different ways to get the callback URL
      if (googleStrategy._oauth2 && googleStrategy._oauth2._redirectUri) {
        callbackURL = googleStrategy._oauth2._redirectUri;
      } else if (googleStrategy._callbackURL) {
        callbackURL = googleStrategy._callbackURL;
      } else {
        // Get it from the strategy options
        const strategyOptions = googleStrategy._options || {};
        callbackURL = strategyOptions.callbackURL || 'Could not extract';
      }
    } catch (error) {
      callbackURL = `Error: ${error.message}`;
    }
  }
  
  res.json({
    message: 'Passport configuration',
    googleStrategyConfigured: !!googleStrategy,
    callbackURL: callbackURL,
    clientID: process.env.GOOGLE_CLIENT_ID ? 'Set (hidden)' : 'Not set',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ? 'Set (hidden)' : 'Not set',
    env: {
      GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL || 'Not set',
      PORT: process.env.PORT || 'Not set (default: 5001)',
    },
    instructions: {
      step1: 'Copy the callbackURL value above',
      step2: 'Go to Google Cloud Console → Credentials → OAuth 2.0 Client ID',
      step3: 'In "Authorized redirect URIs", add the callbackURL EXACTLY as shown',
      step4: 'Make sure there are NO spaces, NO trailing slash, and it matches character-by-character',
      step5: 'Click Save and wait 1-2 minutes for changes to propagate',
    }
  });
});

module.exports = router;

