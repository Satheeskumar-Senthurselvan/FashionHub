const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Enhanced Authentication Middleware
 * Includes security improvements and better error handling
 */
const auth = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'No token provided. Please login to access this resource.',
        requestId: req.id,
      });
    }

    // Handle both "Bearer token" and just "token" formats
    const token = authHeader.startsWith('Bearer ') 
      ? authHeader.replace('Bearer ', '').trim()
      : authHeader.trim();
    
    if (!token || token.length < 10) {
      return res.status(401).json({ 
        error: 'Invalid token format',
        message: 'Token format is invalid.',
        requestId: req.id,
      });
    }

    // Verify token with proper error handling
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({ 
          error: 'Token expired',
          message: 'Your session has expired. Please login again.',
          requestId: req.id,
        });
      } else if (jwtError.name === 'JsonWebTokenError') {
        return res.status(401).json({ 
          error: 'Invalid token',
          message: 'Token is not valid.',
          requestId: req.id,
        });
      }
      throw jwtError;
    }

    // Validate decoded token has required fields
    if (!decoded.id) {
      return res.status(401).json({ 
        error: 'Invalid token payload',
        message: 'Token is malformed.',
        requestId: req.id,
      });
    }

    // Find user and verify they still exist and are active
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({ 
        error: 'User not found',
        message: 'User associated with this token no longer exists.',
        requestId: req.id,
      });
    }

    // Attach user to request
    req.user = user;
    req.userId = user._id.toString();
    
    next();
  } catch (error) {
    console.error('[AUTH ERROR]', {
      error: error.message,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      requestId: req.id,
      timestamp: new Date().toISOString(),
    });
    
    res.status(500).json({ 
      error: 'Authentication error',
      message: 'An error occurred during authentication.',
      requestId: req.id,
    });
  }
};

/**
 * Helper function to check if user has admin privileges
 * super_admin and admin both have admin privileges
 */
const hasAdminAccess = (role) => {
  return role === 'super_admin' || role === 'admin';
};

/**
 * Helper function to check if user has staff or higher privileges
 * super_admin, admin, and staff all have staff privileges
 */
const hasStaffAccess = (role) => {
  return role === 'super_admin' || role === 'admin' || role === 'staff';
};

/**
 * Admin Authorization Middleware
 * Allows super_admin and admin roles
 */
const admin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Authentication required',
      message: 'Please login first.',
      requestId: req.id,
    });
  }

  if (!hasAdminAccess(req.user.role)) {
    console.warn('[AUTH WARNING] Unauthorized admin access attempt:', {
      userId: req.user._id,
      userRole: req.user.role,
      ip: req.ip,
      path: req.path,
      requestId: req.id,
      timestamp: new Date().toISOString(),
    });
    
    return res.status(403).json({ 
      error: 'Access denied',
      message: 'This resource requires administrator privileges.',
      requestId: req.id,
    });
  }

  next();
};

/**
 * Super Admin Authorization Middleware
 * Only allows super_admin role
 */
const superAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Authentication required',
      message: 'Please login first.',
      requestId: req.id,
    });
  }

  if (req.user.role !== 'super_admin') {
    console.warn('[AUTH WARNING] Unauthorized super admin access attempt:', {
      userId: req.user._id,
      userRole: req.user.role,
      ip: req.ip,
      path: req.path,
      requestId: req.id,
      timestamp: new Date().toISOString(),
    });
    
    return res.status(403).json({ 
      error: 'Access denied',
      message: 'This resource requires super administrator privileges.',
      requestId: req.id,
    });
  }

  next();
};

/**
 * Staff Authorization Middleware
 * Allows super_admin, admin, and staff roles
 */
const staff = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Authentication required',
      message: 'Please login first.',
      requestId: req.id,
    });
  }

  if (!hasStaffAccess(req.user.role)) {
    console.warn('[AUTH WARNING] Unauthorized staff access attempt:', {
      userId: req.user._id,
      userRole: req.user.role,
      ip: req.ip,
      path: req.path,
      requestId: req.id,
      timestamp: new Date().toISOString(),
    });
    
    return res.status(403).json({ 
      error: 'Access denied',
      message: 'This resource requires staff or administrator privileges.',
      requestId: req.id,
    });
  }

  next();
};

/**
 * Role-based authorization middleware
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        requestId: req.id,
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Access denied',
        message: `This resource requires one of the following roles: ${roles.join(', ')}`,
        requestId: req.id,
      });
    }

    next();
  };
};

/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
      return next(); // No token, continue without user
    }

    const token = authHeader.startsWith('Bearer ') 
      ? authHeader.replace('Bearer ', '').trim()
      : authHeader.trim();
    
    if (!token || token.length < 10) {
      return next(); // Invalid token, continue without user
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      if (decoded.id) {
        const user = await User.findById(decoded.id).select('-password');
        if (user) {
          req.user = user;
          req.userId = user._id.toString();
        }
      }
    } catch (error) {
      // Token invalid/expired, continue without user
    }
    
    next();
  } catch (error) {
    // Error occurred, continue without user
    next();
  }
};

module.exports = { 
  auth, 
  admin,
  superAdmin,
  staff,
  authorize,
  optionalAuth,
  hasAdminAccess,
  hasStaffAccess,
};

