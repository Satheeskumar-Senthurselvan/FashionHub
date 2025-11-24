const mongoose = require('mongoose')

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    category: {
      type: String,
      enum: ['marketing', 'analytics', 'email', 'general', 'payment', 'shipping'],
      default: 'general',
    },
    description: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
)

// Index for faster lookups (key already has unique: true which creates an index)
settingsSchema.index({ category: 1 })

module.exports = mongoose.model('Settings', settingsSchema)

