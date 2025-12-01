const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const passport = require('../utils/passport');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { validateRegistration, validateLogin, normalizeGmailAddress } = require('../middleware/validation');
const { logActivity, getClientIp, getUserAgent } = require('../utils/activityLogger');
const { sendPasswordResetEmail, sendPasswordResetSuccessEmail } = require('../utils/email');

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
      return res.status(400).json({ 
        message: 'User already exists',
        error: 'User with this email already exists. Please login instead.'
      });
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
    console.error('❌ Registration error:', error);
    res.status(500).json({ 
      message: error.message || 'Registration failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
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
    // Get frontend URL helper function
    const getFrontendUrl = () => {
      let url = process.env.FRONTEND_URL || 
                process.env.NEXT_PUBLIC_FRONTEND_URL ||
                process.env.WEB_URL ||
                'http://localhost:3000';
      
      // In production, ensure HTTPS
      if (process.env.NODE_ENV === 'production' && !url.startsWith('http')) {
        url = `https://${url}`;
      } else if (process.env.NODE_ENV === 'production' && url.startsWith('http://')) {
        url = url.replace('http://', 'https://');
      }
      
      return url;
    };
    
    // Verify we have the authorization code
    if (!req.query.code) {
      const frontendUrl = getFrontendUrl();
      return res.redirect(`${frontendUrl}/login?error=no_code`);
    }
    
    passport.authenticate('google', { 
      session: false, 
      failureRedirect: false // Handle failure manually
    }, (err, user, info) => {
      if (err) {
        console.error('[Google OAuth] Authentication error:', err.message);
        const frontendUrl = getFrontendUrl();
        return res.redirect(`${frontendUrl}/login?error=google_auth_failed`);
      }
      if (!user) {
        console.error('[Google OAuth] Authentication failed');
        const frontendUrl = getFrontendUrl();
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
      // Get frontend URL - check multiple environment variables
      let frontendUrl = process.env.FRONTEND_URL || 
                       process.env.NEXT_PUBLIC_FRONTEND_URL ||
                       process.env.WEB_URL ||
                       'http://localhost:3000';
      
      // In production, ensure HTTPS
      if (process.env.NODE_ENV === 'production' && !frontendUrl.startsWith('http')) {
        frontendUrl = `https://${frontendUrl}`;
      } else if (process.env.NODE_ENV === 'production' && frontendUrl.startsWith('http://')) {
        frontendUrl = frontendUrl.replace('http://', 'https://');
      }
      
      const redirectUrl = `${frontendUrl}/auth/callback?token=${token}&user=${encodeURIComponent(JSON.stringify({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      }))}`;
      
      res.redirect(redirectUrl);
    } catch (error) {
      console.error('Google OAuth callback error:', error);
      const frontendUrl = process.env.FRONTEND_URL || 
                         process.env.NEXT_PUBLIC_FRONTEND_URL ||
                         process.env.WEB_URL ||
                         'http://localhost:3000';
      const finalUrl = (process.env.NODE_ENV === 'production' && !frontendUrl.startsWith('http')) 
        ? `https://${frontendUrl}` 
        : frontendUrl;
      res.redirect(`${finalUrl}/login?error=oauth_failed`);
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

// Forgot Password - Request password reset
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Normalize email
    let normalizedEmail = email.toLowerCase().trim();
    normalizedEmail = normalizeGmailAddress(normalizedEmail);

    // Find user
    const user = await User.findOne({ email: normalizedEmail });
    
    // For security, don't reveal if user exists or not
    // Always return success message to prevent email enumeration
    if (!user) {
      // Log the attempt
      await logActivity({
        userId: null,
        action: 'password.reset.requested',
        entityType: 'auth',
        description: `Password reset requested for ${normalizedEmail} (user not found)`,
        metadata: {
          email: normalizedEmail,
          reason: 'user_not_found',
        },
        ipAddress: getClientIp(req),
        userAgent: getUserAgent(req),
      });
      
      // Return success to prevent email enumeration
      return res.json({ 
        message: 'If an account with that email exists, a password reset link has been sent.' 
      });
    }

    // Check if user has a password (OAuth users might not have one)
    if (!user.password) {
      await logActivity({
        userId: user._id,
        action: 'password.reset.requested',
        entityType: 'auth',
        description: `Password reset requested for ${user.name} (no password set - OAuth user)`,
        metadata: {
          email: normalizedEmail,
          userId: user._id.toString(),
          reason: 'oauth_user',
        },
        ipAddress: getClientIp(req),
        userAgent: getUserAgent(req),
      });
      
      return res.json({ 
        message: 'If an account with that email exists, a password reset link has been sent.' 
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpires = new Date(Date.now() + 3600000); // 1 hour from now

    // Save reset token to user
    user.passwordResetToken = resetToken;
    user.passwordResetExpires = resetTokenExpires;
    await user.save();

    // Log the request immediately
    await logActivity({
      userId: user._id,
      action: 'password.reset.requested',
      entityType: 'auth',
      description: `Password reset requested for ${user.name}`,
      metadata: {
        email: normalizedEmail,
        userId: user._id.toString(),
      },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });

    // Send password reset email asynchronously (non-blocking)
    // This allows us to respond immediately to the user
    sendPasswordResetEmail(user.email, resetToken, user.name)
      .then(() => {
        // Log successful email send
        logActivity({
          userId: user._id,
          action: 'password.reset.email.sent',
          entityType: 'auth',
          description: `Password reset email sent to ${user.name}`,
          metadata: {
            email: normalizedEmail,
            userId: user._id.toString(),
          },
          ipAddress: getClientIp(req),
          userAgent: getUserAgent(req),
        }).catch(err => console.error('Error logging email sent:', err));
      })
      .catch((emailError) => {
        console.error('Error sending password reset email:', emailError.message);
        
        // Clear the reset token if email failed (in background)
        user.passwordResetToken = null;
        user.passwordResetExpires = null;
        user.save().catch(err => console.error('Error clearing reset token:', err));
        
        // Log email failure
        logActivity({
          userId: user._id,
          action: 'password.reset.email.failed',
          entityType: 'auth',
          description: `Password reset email failed for ${user.name}`,
          metadata: {
            email: normalizedEmail,
            userId: user._id.toString(),
            error: emailError.message,
          },
          ipAddress: getClientIp(req),
          userAgent: getUserAgent(req),
        }).catch(err => console.error('Error logging email failure:', err));
      });

    // Return success immediately (don't reveal if user exists)
    res.json({ 
      message: 'If an account with that email exists, a password reset link has been sent.' 
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ 
      message: 'An error occurred. Please try again later.' 
    });
  }
});

// Verify Reset Token - Check if token is valid
router.get('/verify-reset-token/:token', async (req, res) => {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({ valid: false, message: 'Token is required' });
    }

    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: Date.now() }, // Token not expired
    });

    if (!user) {
      return res.json({ valid: false, message: 'Invalid or expired reset token' });
    }

    res.json({ valid: true, message: 'Token is valid' });
  } catch (error) {
    console.error('Verify reset token error:', error);
    res.status(500).json({ valid: false, message: 'An error occurred' });
  }
});

// Reset Password - Reset password with token
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ message: 'Token and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Find user with valid token
    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: Date.now() }, // Token not expired
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    // Check if user has a password field (should always be true, but safety check)
    if (!user.password && !password) {
      return res.status(400).json({ message: 'Cannot reset password for OAuth accounts' });
    }

    // Set new password (will be hashed by pre-save hook)
    user.password = password;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    await user.save();

    // Send success email
    try {
      await sendPasswordResetSuccessEmail(user.email, user.name);
    } catch (emailError) {
      // Don't fail the request if email fails
      console.error('Error sending password reset success email:', emailError);
    }

    // Log password reset
    await logActivity({
      userId: user._id,
      action: 'password.reset.completed',
      entityType: 'auth',
      description: `${user.name} successfully reset their password`,
      metadata: {
        email: user.email,
        userId: user._id.toString(),
      },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });

    res.json({ message: 'Password has been reset successfully. You can now login with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ 
      message: 'An error occurred while resetting password. Please try again.' 
    });
  }
});

// Test email configuration (development only)
router.post('/test-email', async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ message: 'This endpoint is only available in development' });
  }

  try {
    const { testEmail } = req.body;
    
    if (!testEmail) {
      return res.status(400).json({ message: 'testEmail is required' });
    }

    console.log('🧪 Testing email configuration...');
    console.log('   SMTP_HOST:', process.env.SMTP_HOST || 'smtp.gmail.com');
    console.log('   SMTP_PORT:', process.env.SMTP_PORT || '587');
    console.log('   SMTP_USER:', process.env.SMTP_USER || process.env.EMAIL_USER || 'NOT SET');
    console.log('   SMTP_PASS:', process.env.SMTP_PASS || process.env.EMAIL_PASS ? '***SET***' : 'NOT SET');

    const { sendPasswordResetEmail } = require('../utils/email');
    const testToken = 'test-token-' + Date.now();
    
    await sendPasswordResetEmail(testEmail, testToken, 'Test User');
    
    res.json({ 
      success: true, 
      message: 'Test email sent successfully! Check your inbox.',
      config: {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: process.env.SMTP_PORT || '587',
        user: process.env.SMTP_USER || process.env.EMAIL_USER || 'NOT SET',
        hasPassword: !!(process.env.SMTP_PASS || process.env.EMAIL_PASS),
      }
    });
  } catch (error) {
    console.error('❌ Email test failed:', error);
    res.status(500).json({ 
      success: false,
      message: 'Email test failed',
      error: error.message,
      config: {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: process.env.SMTP_PORT || '587',
        user: process.env.SMTP_USER || process.env.EMAIL_USER || 'NOT SET',
        hasPassword: !!(process.env.SMTP_PASS || process.env.EMAIL_PASS),
      },
      help: 'Please check your .env file and ensure SMTP_USER and SMTP_PASS are set correctly.'
    });
  }
});

module.exports = router;

