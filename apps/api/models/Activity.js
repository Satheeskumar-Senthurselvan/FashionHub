const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false, // Allow null for failed login attempts
  },
  action: {
    type: String,
    required: true,
    enum: [
      // Product actions
      'product.created',
      'product.updated',
      'product.deleted',
      // Order actions
      'order.created',
      'order.updated',
      'order.status_changed',
      'order.cancelled',
      // User actions
      'user.created',
      'user.updated',
      'user.deleted',
      'user.role_changed',
      'user.password_changed',
      // Category actions
      'category.created',
      'category.updated',
      'category.deleted',
      // Blog actions
      'blog.created',
      'blog.updated',
      'blog.deleted',
      // Review actions
      'review.created',
      'review.updated',
      'review.deleted',
      'review.approved',
      'review.rejected',
      // Content actions
      'content.updated',
      'settings.updated',
      // Promotion actions
      'promotion.created',
      'promotion.updated',
      'promotion.deleted',
      // Authentication actions
      'login',
      'login.failed',
      'logout',
      'password.reset.requested',
      'password.reset.completed',
      // System actions
      'system.backup',
      'system.restore',
    ],
  },
  entityType: {
    type: String,
    required: true,
    enum: ['product', 'order', 'user', 'category', 'blog', 'review', 'content', 'settings', 'promotion', 'auth', 'system'],
  },
  entityId: {
    type: String,
  },
  description: {
    type: String,
    required: true,
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  ipAddress: {
    type: String,
  },
  userAgent: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient queries
activitySchema.index({ createdAt: -1 });
activitySchema.index({ user: 1, createdAt: -1 });
activitySchema.index({ entityType: 1, entityId: 1 });
activitySchema.index({ action: 1 });

module.exports = mongoose.model('Activity', activitySchema);

