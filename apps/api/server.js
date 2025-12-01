const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables first
dotenv.config();

// Security middleware
const {
  helmetConfig,
  corsOptions,
  apiLimiter,
  requestSizeLimiter,
  securityHeaders,
  requestId,
  securityLogger,
  mongoSanitize,
  xss,
  hpp,
} = require('./middleware/security');

const app = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// Security Middleware (order matters!)
app.use(helmetConfig); // Security headers

app.use(require('cors')(corsOptions)); // CORS with whitelist

app.use(requestId); // Request ID for tracking
app.use(securityHeaders); // Additional security headers

app.use(securityLogger); // Security logging
app.use(requestSizeLimiter); // Request size limiting

// Body parsing (must come after security middleware)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Data sanitization (must come after body parsing)
app.use(mongoSanitize()); // Prevent NoSQL injection
app.use(xss()); // Prevent XSS attacks
app.use(hpp()); // Prevent HTTP Parameter Pollution

// Rate limiting (apply to all routes except OAuth callbacks)
app.use('/api', (req, res, next) => {
  // Skip rate limiting for OAuth callbacks (they come from Google's servers)
  const isOAuthRoute = req.path === '/auth/google/callback' || 
                       req.path === '/auth/google' ||
                       req.url.includes('/auth/google') ||
                       req.originalUrl.includes('/auth/google');
  
  if (isOAuthRoute) {
    return next();
  }
  apiLimiter(req, res, next);
});

// Routes with specific rate limiting
const { authLimiter, uploadLimiter, adminLimiter } = require('./middleware/security');

// Initialize Passport for OAuth
const passport = require('./utils/passport');
app.use(passport.initialize());

// OAuth routes need to be accessible without strict rate limiting
// Create a custom limiter that's more lenient for OAuth
const oauthLimiter = require('express-rate-limit')({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // More lenient for OAuth
  message: { error: 'Too many OAuth requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply different rate limiting based on route
app.use('/api/auth', (req, res, next) => {
  const isOAuthRoute = req.path === '/google' || req.path === '/google/callback' || 
                       req.url.includes('/google') || req.originalUrl.includes('/google');
  
  if (isOAuthRoute) {
    // Use lenient rate limiting for OAuth
    return oauthLimiter(req, res, (err) => {
      if (err) {
        return res.status(429).json({ error: 'Too many requests' });
      }
      next();
    });
  }
  // Use strict rate limiting for other auth routes
  return authLimiter(req, res, next);
}, require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/users', require('./routes/users'));
app.use('/api/blog', require('./routes/blog'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/admin', adminLimiter, require('./routes/admin'));
app.use('/api/content', require('./routes/content'));
app.use('/api/upload', uploadLimiter, require('./routes/upload'));
app.use('/api/activities', require('./routes/activities'));
app.use('/api/discounts', require('./routes/discounts'));
app.use('/api/promotions', require('./routes/promotions'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/email-campaigns', require('./routes/email-campaigns'));

// Health check endpoint (no rate limiting)
app.get('/health', async (req, res) => {
  const dbHealth = await healthCheck();
  const isHealthy = dbHealth.status === 'healthy';
  
  res.status(isHealthy ? 200 : 503).json({ 
    status: isHealthy ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: dbHealth,
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
      rss: Math.round(process.memoryUsage().rss / 1024 / 1024),
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Don't leak error details in production
  const message = process.env.NODE_ENV === 'production' 
    ? 'Internal server error' 
    : err.message;
  
  res.status(err.status || 500).json({ 
    error: message,
    requestId: req.id,
  });
});

// MongoDB Connection with optimized settings
const { connectDB, healthCheck } = require('./config/database');

// Connect to database
connectDB();

// Validate email configuration on startup
const validateEmailConfig = () => {
  const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
  const frontendUrl = process.env.FRONTEND_URL || process.env.NEXT_PUBLIC_FRONTEND_URL;
  const nodeEnv = process.env.NODE_ENV || 'development';
  
  console.log('\n📧 Email Configuration Check:');
  console.log(`   SMTP_USER: ${smtpUser ? '✅ Set' : '❌ Missing'}`);
  console.log(`   SMTP_PASS: ${smtpPass ? '✅ Set' : '❌ Missing'}`);
  console.log(`   SMTP_HOST: ${process.env.SMTP_HOST || 'Using default: smtp.gmail.com'}`);
  console.log(`   FRONTEND_URL: ${frontendUrl || '⚠️  Not set (will use localhost)'}`);
  console.log(`   NODE_ENV: ${nodeEnv}`);
  
  if (!smtpUser || !smtpPass) {
    console.warn('\n⚠️  WARNING: Email configuration is incomplete!');
    console.warn('   Password reset emails will NOT work.');
    console.warn('   Please set the following environment variables:');
    console.warn('   - SMTP_USER or EMAIL_USER');
    console.warn('   - SMTP_PASS or EMAIL_PASS');
    if (nodeEnv === 'production') {
      console.error('\n🔴 CRITICAL: Email is required for production!');
    }
  } else {
    console.log('   ✅ Email configuration looks good!');
  }
  
  if (nodeEnv === 'production' && (!frontendUrl || frontendUrl.includes('localhost'))) {
    console.warn('\n⚠️  WARNING: FRONTEND_URL is not set or uses localhost in production!');
    console.warn('   Password reset links may not work correctly.');
    console.warn('   Please set FRONTEND_URL to your production domain (e.g., https://yourdomain.com)');
  }
  
  console.log('');
};

// Validate email config
validateEmailConfig();

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

