const mongoose = require('mongoose')

const promotionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    type: {
      type: String,
      enum: ['banner', 'popup', 'badge', 'flash_sale', 'limited_offer'],
      required: true,
    },
    image: {
      type: String,
    },
    link: {
      type: String,
    },
    discountCode: {
      type: String,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'scheduled'],
      default: 'active',
    },
    priority: {
      type: Number,
      default: 0,
    },
    targetAudience: {
      type: String,
      enum: ['all', 'new_users', 'returning_users', 'vip'],
      default: 'all',
    },
    displayOn: {
      type: [String],
      enum: ['homepage', 'products', 'cart', 'checkout', 'all'],
      default: ['all'],
    },
    clickCount: {
      type: Number,
      default: 0,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    // Popup-specific settings
    popupSettings: {
      // Trigger type: 'exit_intent', 'delayed', 'scroll', 'immediate', 'first_visit'
      triggerType: {
        type: String,
        enum: ['exit_intent', 'delayed', 'scroll', 'immediate', 'first_visit'],
        default: 'exit_intent',
      },
      // Delay in milliseconds before showing (for delayed trigger)
      delay: {
        type: Number,
        default: 2000, // 2 seconds
      },
      // Scroll percentage to trigger popup (for scroll trigger)
      scrollPercentage: {
        type: Number,
        default: 50, // 50% scroll
        min: 0,
        max: 100,
      },
      // Frequency capping: how often to show (days)
      frequencyDays: {
        type: Number,
        default: 7, // Show once per week
      },
      // Frequency capping: max times per user
      maxViewsPerUser: {
        type: Number,
        default: 3, // Max 3 times per user
      },
      // Auto-close after X seconds (0 = no auto-close)
      autoCloseDelay: {
        type: Number,
        default: 0, // No auto-close by default
      },
      // Show only on mobile/desktop
      deviceType: {
        type: String,
        enum: ['all', 'mobile', 'desktop'],
        default: 'all',
      },
      // Pages where popup should appear
      pages: {
        type: [String],
        default: ['all'],
        enum: ['all', 'homepage', 'products', 'product_detail', 'cart', 'checkout'],
      },
      // Days since last visit to show popup (for returning users)
      daysSinceLastVisit: {
        type: Number,
        default: null, // null = show anytime
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    archivedAt: {
      type: Date,
    },
    archivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
)

promotionSchema.index({ status: 1, startDate: 1, endDate: 1 })
promotionSchema.index({ type: 1, status: 1 })
promotionSchema.index({ isArchived: 1 }) // Filter archived promotions

module.exports = mongoose.model('Promotion', promotionSchema)

