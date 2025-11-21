const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: [
      'product.created',
      'product.updated',
      'product.deleted',
      'order.created',
      'order.updated',
      'order.status_changed',
      'user.created',
      'user.updated',
      'user.deleted',
      'category.created',
      'category.updated',
      'category.deleted',
      'blog.created',
      'blog.updated',
      'blog.deleted',
      'review.created',
      'review.updated',
      'review.deleted',
      'content.updated',
      'settings.updated',
      'login',
      'logout',
    ],
  },
  entityType: {
    type: String,
    required: true,
    enum: ['product', 'order', 'user', 'category', 'blog', 'review', 'content', 'settings', 'auth'],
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

