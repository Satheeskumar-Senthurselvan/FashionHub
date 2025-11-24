const Activity = require('../models/Activity');

/**
 * Log an activity
 * @param {Object} options
 * @param {String} options.userId - User ID who performed the action
 * @param {String} options.action - Action type (e.g., 'product.created')
 * @param {String} options.entityType - Entity type (e.g., 'product')
 * @param {String} options.entityId - Entity ID (optional)
 * @param {String} options.description - Human-readable description
 * @param {Object} options.metadata - Additional metadata (optional)
 * @param {String} options.ipAddress - IP address (optional)
 * @param {String} options.userAgent - User agent (optional)
 */
const logActivity = async ({
  userId,
  action,
  entityType,
  entityId,
  description,
  metadata = {},
  ipAddress,
  userAgent,
}) => {
  try {
    // Only log if userId is provided (skip system activities without user)
    // For failed logins, we'll handle it differently
    if (!userId && action !== 'login.failed') {
      return; // Skip activities without user context
    }
    
    const activity = new Activity({
      user: userId || null, // Allow null for failed login attempts
      action,
      entityType,
      entityId,
      description,
      metadata,
      ipAddress,
      userAgent,
    });
    await activity.save();
  } catch (error) {
    // Don't throw error - activity logging shouldn't break the main flow
    console.error('Error logging activity:', error);
  }
};

/**
 * Get client IP address from request
 */
const getClientIp = (req) => {
  return (
    req.headers['x-forwarded-for']?.split(',')[0] ||
    req.headers['x-real-ip'] ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    'unknown'
  );
};

/**
 * Get user agent from request
 */
const getUserAgent = (req) => {
  return req.headers['user-agent'] || 'unknown';
};

module.exports = {
  logActivity,
  getClientIp,
  getUserAgent,
};

