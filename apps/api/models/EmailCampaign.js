const mongoose = require('mongoose')

const emailCampaignSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['welcome', 'promotional', 'newsletter', 'abandoned_cart', 'transactional'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    htmlContent: {
      type: String,
    },
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'active', 'paused', 'completed'],
      default: 'draft',
    },
    scheduledAt: {
      type: Date,
    },
    targetAudience: {
      type: String,
      enum: ['all', 'new_users', 'returning_users', 'vip', 'newsletter_subscribers'],
      default: 'all',
    },
    sent: {
      type: Number,
      default: 0,
    },
    opened: {
      type: Number,
      default: 0,
    },
    clicked: {
      type: Number,
      default: 0,
    },
    bounced: {
      type: Number,
      default: 0,
    },
    unsubscribed: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
)

emailCampaignSchema.index({ status: 1, scheduledAt: 1 })
emailCampaignSchema.index({ type: 1, status: 1 })

module.exports = mongoose.model('EmailCampaign', emailCampaignSchema)

