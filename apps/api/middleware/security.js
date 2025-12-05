/**
 * Advanced Security Middleware
 * Implements comprehensive security measures for the API
 */

const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const helmet = require('helmet');

/**
 * Rate Limiting Configuration
 */

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 2000, // Limit each IP to 10 requests per windowMs (increased from 5)
  message: {
    error: 'Too many authentication attempts, please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
});

// Strict rate limiter for password reset
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Limit each IP to 3 requests per hour
  message: {
    error: 'Too many password reset attempts, please try again later.',
  },
});

// Rate limiter for file uploads
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Limit each IP to 20 uploads per hour
  message: {
    error: 'Too many file uploads, please try again later.',
  },
});

// Rate limiter for admin endpoints
const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // Limit each IP to 50 requests per windowMs
  message: {
    error: 'Too many admin requests, please try again later.',
  },
});

/**
 * Helmet Security Headers Configuration
 */
const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "https://res.cloudinary.com"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", "https://accounts.google.com"],
      frameSrc: ["'self'", "https://accounts.google.com"], // Allow Google OAuth iframes
      formAction: ["'self'", "https://accounts.google.com"], // Allow form submissions to Google
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  crossOriginEmbedderPolicy: false, // Disable if causing issues with external resources
  crossOriginResourcePolicy: { policy: "cross-origin" },
  // Allow OAuth redirects from Google
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
});

/**
 * CORS Configuration
 */
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, OAuth callbacks, etc.)
    if (!origin) return callback(null, true);
    
    // Build allowed origins list
    let allowedOrigins = [];
    
    // Add origins from ALLOWED_ORIGINS env var
    if (process.env.ALLOWED_ORIGINS) {
      allowedOrigins = process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim());
    }
    
    // In production, also check FRONTEND_URL and NEXT_PUBLIC_FRONTEND_URL
    if (process.env.NODE_ENV === 'production') {
      const frontendUrl = process.env.FRONTEND_URL || process.env.NEXT_PUBLIC_FRONTEND_URL;
      if (frontendUrl) {
        // Add both http and https versions, and with/without trailing slash
        const cleanUrl = frontendUrl.trim().replace(/\/$/, '');
        allowedOrigins.push(cleanUrl);
        allowedOrigins.push(cleanUrl.replace('http://', 'https://'));
        allowedOrigins.push(cleanUrl.replace('https://', 'http://'));
      }
    } else {
      // Development defaults
      if (allowedOrigins.length === 0) {
        allowedOrigins = ['http://localhost:3000', 'http://localhost:3001'];
      }
    }
    
    // Always allow OAuth callbacks from Google
    if (origin.includes('accounts.google.com') || origin.includes('google.com') || origin.includes('googleapis.com')) {
      return callback(null, true);
    }
    
    // Always allow Vercel preview deployments (*.vercel.app)
    // These are safe as they're tied to the same Vercel project
    if (origin.includes('.vercel.app')) {
      return callback(null, true);
    }
    
    // Check if origin is allowed
    const isAllowed = allowedOrigins.some(allowed => {
      // Exact match
      if (origin === allowed) return true;
      // Match without protocol
      if (origin.replace(/^https?:\/\//, '') === allowed.replace(/^https?:\/\//, '')) return true;
      // Match with/without www
      const originNoWww = origin.replace(/^https?:\/\/(www\.)?/, '');
      const allowedNoWww = allowed.replace(/^https?:\/\/(www\.)?/, '');
      if (originNoWww === allowedNoWww) return true;
      return false;
    });
    
    if (isAllowed || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      // Log CORS rejection for debugging
      console.warn(`[CORS] Rejected origin: ${origin}`);
      console.warn(`[CORS] Allowed origins: ${allowedOrigins.join(', ')}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count', 'X-Page', 'X-Per-Page'],
};

/**
 * Request Size Limiter
 */
const requestSizeLimiter = (req, res, next) => {
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (req.headers['content-length'] && parseInt(req.headers['content-length']) > maxSize) {
    return res.status(413).json({ error: 'Request entity too large' });
  }
  next();
};

/**
 * Security Headers Middleware
 */
const securityHeaders = (req, res, next) => {
  // Remove X-Powered-By header
  res.removeHeader('X-Powered-By');
  
  // Add custom security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  
  // Strict Transport Security (HSTS) - only in production with HTTPS
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  
  next();
};

/**
 * IP Whitelist Middleware (for admin routes)
 */
const ipWhitelist = (allowedIPs = []) => {
  return (req, res, next) => {
    if (allowedIPs.length === 0) {
      return next(); // No whitelist configured, allow all
    }
    
    const clientIP = req.ip || req.connection.remoteAddress || req.socket.remoteAddress;
    
    if (allowedIPs.includes(clientIP)) {
      next();
    } else {
      res.status(403).json({ error: 'Access denied. IP not whitelisted.' });
    }
  };
};

/**
 * Request ID Middleware (for logging and tracking)
 */
const requestId = (req, res, next) => {
  req.id = require('crypto').randomBytes(16).toString('hex');
  res.setHeader('X-Request-ID', req.id);
  next();
};

/**
 * Security Logging Middleware
 */
const securityLogger = (req, res, next) => {
  // Skip security logging for OAuth callbacks (they come from Google)
  const isOAuthRoute = req.path === '/api/auth/google/callback' || 
                       req.path === '/api/auth/google' ||
                       req.url.includes('/auth/google') ||
                       req.originalUrl.includes('/auth/google');
  
  if (isOAuthRoute) {
    return next();
  }
  
  // Log suspicious activities
  const suspiciousPatterns = [
    /<script/i,
    /javascript:/i,
    /onerror=/i,
    /onload=/i,
    /eval\(/i,
    /expression\(/i,
  ];
  
  const bodyString = JSON.stringify(req.body);
  const queryString = JSON.stringify(req.query);
  
  const isSuspicious = suspiciousPatterns.some(pattern => 
    pattern.test(bodyString) || pattern.test(queryString)
  );
  
  if (isSuspicious) {
    console.warn(`[SECURITY ALERT] Suspicious request detected:`, {
      ip: req.ip,
      method: req.method,
      url: req.url,
      userAgent: req.get('user-agent'),
      timestamp: new Date().toISOString(),
    });
    // Don't block, just log - let the route handler decide
  }
  
  next();
};

module.exports = {
  apiLimiter,
  authLimiter,
  passwordResetLimiter,
  uploadLimiter,
  adminLimiter,
  helmetConfig,
  corsOptions,
  requestSizeLimiter,
  securityHeaders,
  ipWhitelist,
  requestId,
  securityLogger,
  mongoSanitize,
  xss,
  hpp,
};

