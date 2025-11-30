const mongoose = require('mongoose')

const discountSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    type: {
      type: String,
      enum: ['percentage', 'fixed', 'free_shipping'],
      required: true,
      default: 'percentage',
    },
    value: {
      type: Number,
      required: true,
      min: 0,
    },
    minPurchase: {
      type: Number,
      default: 0,
    },
    maxDiscount: {
      type: Number,
      default: null,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    usageLimit: {
      type: Number,
      default: null, // null means unlimited
    },
    usedCount: {
      type: Number,
      default: 0,
    },
    userLimit: {
      type: Number,
      default: 1, // How many times a user can use this code
    },
    applicableTo: {
      type: String,
      enum: ['all', 'products', 'categories', 'users'],
      default: 'all',
    },
    productIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    }],
    categoryIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
    }],
    userIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    status: {
      type: String,
      enum: ['active', 'inactive', 'expired'],
      default: 'active',
    },
    isFlashSale: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: Number,
      default: 0, // Higher priority discounts are applied first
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

// Index for faster lookups (code already has index: true in schema)
discountSchema.index({ status: 1, startDate: 1, endDate: 1 })
discountSchema.index({ isFlashSale: 1, status: 1 })

// Method to check if discount is valid
discountSchema.methods.isValid = function(userId = null, cartTotal = 0, productIds = []) {
  const now = new Date()
  
  // Check dates
  if (now < this.startDate || now > this.endDate) {
    return { valid: false, message: 'Discount code is not valid at this time' }
  }
  
  // Check status
  if (this.status !== 'active') {
    return { valid: false, message: 'Discount code is not active' }
  }
  
  // Check usage limit
  if (this.usageLimit && this.usedCount >= this.usageLimit) {
    return { valid: false, message: 'Discount code has reached its usage limit' }
  }
  
  // Check minimum purchase
  if (cartTotal < this.minPurchase) {
    return { valid: false, message: `Minimum purchase of Rs. ${this.minPurchase} required` }
  }
  
  // Check applicable to
  if (this.applicableTo === 'products' && productIds.length > 0) {
    const hasApplicableProduct = productIds.some(id => 
      this.productIds.some(pid => pid.toString() === id.toString())
    )
    if (!hasApplicableProduct) {
      return { valid: false, message: 'Discount code is not applicable to selected products' }
    }
  }
  
  if (this.applicableTo === 'categories' && productIds.length > 0) {
    // This would need product category lookup
    // For now, we'll skip this check
  }
  
  // Check if discount is user-specific
  if (this.applicableTo === 'users') {
    // If no userId provided (guest user), check if discount allows guests
    if (!userId) {
      // If discount has specific userIds, it's not available for guests
      if (this.userIds && this.userIds.length > 0) {
        return { valid: false, message: 'This discount code requires you to be logged in' }
      }
      // If no specific users, allow guests
    } else {
      // User is logged in, check if they're allowed
      const isUserAllowed = this.userIds.some(id => id.toString() === userId.toString())
      if (!isUserAllowed && this.userIds && this.userIds.length > 0) {
        return { valid: false, message: 'Discount code is not available for your account' }
      }
    }
  }
  
  return { valid: true }
}

// Method to calculate discount amount
discountSchema.methods.calculateDiscount = function(cartTotal) {
  if (this.type === 'percentage') {
    let discount = (cartTotal * this.value) / 100
    if (this.maxDiscount) {
      discount = Math.min(discount, this.maxDiscount)
    }
    return discount
  } else if (this.type === 'fixed') {
    return Math.min(this.value, cartTotal)
  } else if (this.type === 'free_shipping') {
    return 0 // Free shipping is handled separately
  }
  return 0
}

module.exports = mongoose.model('Discount', discountSchema)

