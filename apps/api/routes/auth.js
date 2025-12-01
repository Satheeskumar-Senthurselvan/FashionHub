const express = require('express');
const jwt = require('jsonwebtoken');
const passport = require('../utils/passport');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { validateRegistration, validateLogin, normalizeGmailAddress } = require('../middleware/validation');
const { logActivity, getClientIp, getUserAgent } = require('../utils/activityLogger');

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign(
    { id }, 
    process.env.JWT_SECRET || 'your-secret-key', 
    {
      expiresIn: process.env.JWT_EXPIRE || '7d',
      issuer: 'thenorthweave-api',
      audience: 'thenorthweave-client',
    }
  );
};

// Register
router.post('/register', validateRegistration, async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Normalize email (validation middleware should have done this, but ensure it)
    // Also apply Gmail normalization to handle dots in Gmail addresses
    let normalizedEmail = email.toLowerCase().trim();
    normalizedEmail = normalizeGmailAddress(normalizedEmail);

    // Check if user exists (check both normalized and original)
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user with normalized email
    const user = new User({ name, email: normalizedEmail, password });
    await user.save();

    const token = generateToken(user._id);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login
router.post('/login', validateLogin, async (req, res) => {
  try {
    // Email is already normalized by validation middleware
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Validation failed',
        message: 'Email and password are required',
        requestId: req.id,
      });
    }

    // Normalize email (validation middleware should have done this, but ensure it)
    // Also apply Gmail normalization to handle dots in Gmail addresses
    let normalizedEmail = email.toLowerCase().trim();
    normalizedEmail = normalizeGmailAddress(normalizedEmail);

    // Find user by email - try both normalized and original formats
    // First try with normalized email (Gmail dots removed)
    let user = await User.findOne({ email: normalizedEmail });
    
    // If not found and it's a Gmail address, try finding by normalizing all stored emails
    if (!user && normalizedEmail.includes('@gmail.com')) {
      // Find all users with Gmail addresses and check if any match when normalized
      const gmailUsers = await User.find({ 
        email: { $regex: /@gmail\.com$/i } 
      });
      
      for (const gmailUser of gmailUsers) {
        const storedNormalized = normalizeGmailAddress(gmailUser.email);
        if (storedNormalized === normalizedEmail) {
          user = gmailUser;
          break;
        }
      }
    }
    
    if (!user) {
      // Log failed login attempt (without user info for security)
      await logActivity({
        userId: null, // No user found
        action: 'login.failed',
        entityType: 'auth',
        description: `Failed login attempt for ${normalizedEmail}`,
        metadata: {
          email: normalizedEmail,
          reason: 'user_not_found',
        },
        ipAddress: getClientIp(req),
        userAgent: getUserAgent(req),
      });
      
      // Don't reveal if user exists or not (security best practice)
      return res.status(401).json({ 
        error: 'Invalid credentials',
        message: 'Invalid email or password',
        requestId: req.id,
      });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      // Log failed login attempt (wrong password)
      await logActivity({
        userId: user._id,
        action: 'login.failed',
        entityType: 'auth',
        description: `Failed login attempt for ${user.name} (${user.role}) - wrong password`,
        metadata: {
          email: normalizedEmail,
          userId: user._id.toString(),
          role: user.role,
          reason: 'wrong_password',
        },
        ipAddress: getClientIp(req),
        userAgent: getUserAgent(req),
      });
      
      return res.status(401).json({ 
        error: 'Invalid credentials',
        message: 'Invalid email or password',
        requestId: req.id,
      });
    }

    // Generate token
    const token = generateToken(user._id);

    // Log login activity
    await logActivity({
      userId: user._id,
      action: 'login',
      entityType: 'auth',
      description: `${user.name} (${user.role}) logged in`,
      metadata: {
        email: normalizedEmail,
        role: user.role,
      },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error.message);
    
    res.status(500).json({ 
      error: 'Login failed',
      message: process.env.NODE_ENV === 'production' 
        ? 'An error occurred during login. Please try again.' 
        : error.message,
      requestId: req.id,
    });
  }
});

// Google OAuth Routes
// Note: These routes should be accessible without additional auth middleware
router.get('/google', (req, res, next) => {
  passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});

router.get('/google/callback', 
  (req, res, next) => {
    // Verify we have the authorization code
    if (!req.query.code) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return res.redirect(`${frontendUrl}/login?error=no_code`);
    }
    
    passport.authenticate('google', { 
      session: false, 
      failureRedirect: false // Handle failure manually
    }, (err, user, info) => {
      if (err) {
        console.error('[Google OAuth] Authentication error:', err.message);
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        return res.redirect(`${frontendUrl}/login?error=google_auth_failed`);
      }
      if (!user) {
        console.error('[Google OAuth] Authentication failed');
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        return res.redirect(`${frontendUrl}/login?error=google_auth_failed`);
      }
      req.user = user;
      next();
    })(req, res, next);
  },
  async (req, res) => {
    try {
      const user = req.user;
      
      if (!user) {
        throw new Error('User not found after authentication');
      }
      
      // Generate token
      const token = generateToken(user._id);

      // Log login activity
      await logActivity({
        userId: user._id,
        action: 'login',
        entityType: 'auth',
        description: `${user.name} (${user.role}) logged in via Google`,
        metadata: {
          email: user.email,
          role: user.role,
          method: 'google_oauth',
        },
        ipAddress: getClientIp(req),
        userAgent: getUserAgent(req),
      });

      // Redirect to frontend with token
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const redirectUrl = `${frontendUrl}/auth/callback?token=${token}&user=${encodeURIComponent(JSON.stringify({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      }))}`;
      
      res.redirect(redirectUrl);
    } catch (error) {
      console.error('Google OAuth callback error:', error);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      res.redirect(`${frontendUrl}/login?error=oauth_failed`);
    }
  }
);

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

