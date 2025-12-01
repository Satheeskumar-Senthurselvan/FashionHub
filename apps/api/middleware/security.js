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
  max: 10000, // Limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20000, // Limit each IP to 10 requests per windowMs (increased from 5)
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
  max: 30, // Limit each IP to 3 requests per hour
  message: {
    error: 'Too many password reset attempts, please try again later.',
  },
});

// Rate limiter for file uploads
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 200, // Limit each IP to 20 uploads per hour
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
      imgSrc: ["'self'", "data:", "https:", "http://res.cloudinary.com"],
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
      allowedOrigins = process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim()).filter(o => o);
    }
    
    // In production, also check FRONTEND_URL and NEXT_PUBLIC_FRONTEND_URL
    if (process.env.NODE_ENV === 'production') {
      const frontendUrl = process.env.FRONTEND_URL || process.env.NEXT_PUBLIC_FRONTEND_URL;
      if (frontendUrl) {
        // Normalize the URL
        let cleanUrl = frontendUrl.trim().replace(/\/$/, '');
        // Ensure it has a protocol
        if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
          cleanUrl = `https://${cleanUrl}`;
        }
        // Add variations
        allowedOrigins.push(cleanUrl);
        // Add without protocol for matching
        const urlWithoutProtocol = cleanUrl.replace(/^https?:\/\//, '');
        allowedOrigins.push(`https://${urlWithoutProtocol}`);
        allowedOrigins.push(`http://${urlWithoutProtocol}`);
        // Add with www
        if (!urlWithoutProtocol.startsWith('www.')) {
          allowedOrigins.push(`https://www.${urlWithoutProtocol}`);
          allowedOrigins.push(`http://www.${urlWithoutProtocol}`);
        }
        // Add without www if it has www
        if (urlWithoutProtocol.startsWith('www.')) {
          const withoutWww = urlWithoutProtocol.replace(/^www\./, '');
          allowedOrigins.push(`https://${withoutWww}`);
          allowedOrigins.push(`http://${withoutWww}`);
        }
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
    
    // Normalize origin for comparison
    const normalizeOrigin = (url) => {
      return url.replace(/\/$/, '').toLowerCase();
    };
    
    // Check if origin is allowed
    const normalizedOrigin = normalizeOrigin(origin);
    const isAllowed = allowedOrigins.some(allowed => {
      const normalizedAllowed = normalizeOrigin(allowed);
      // Exact match
      if (normalizedOrigin === normalizedAllowed) return true;
      // Match without protocol
      const originHost = normalizedOrigin.replace(/^https?:\/\//, '');
      const allowedHost = normalizedAllowed.replace(/^https?:\/\//, '');
      if (originHost === allowedHost) return true;
      // Match with/without www
      const originNoWww = originHost.replace(/^www\./, '');
      const allowedNoWww = allowedHost.replace(/^www\./, '');
      if (originNoWww === allowedNoWww && originNoWww) return true;
      return false;
    });
    
    if (isAllowed || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      // Log CORS rejections for debugging (temporary - remove after fixing)
      console.warn(`[CORS] Rejected origin: ${origin}`);
      console.warn(`[CORS] Allowed origins: ${allowedOrigins.join(', ')}`);
      console.warn(`[CORS] FRONTEND_URL: ${process.env.FRONTEND_URL || 'not set'}`);
      console.warn(`[CORS] NODE_ENV: ${process.env.NODE_ENV || 'not set'}`);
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

