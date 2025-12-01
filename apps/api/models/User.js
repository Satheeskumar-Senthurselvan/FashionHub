const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: false, // Not required for OAuth users
    validate: {
      validator: function(v) {
        // If password is provided, it must be at least 6 characters
        // If password is not provided (OAuth users), validation passes
        if (!v) return true; // Allow empty password for OAuth users
        return v.length >= 6;
      },
      message: 'Password must be at least 6 characters long'
    },
  },
  googleId: {
    type: String,
    sparse: true, // Allows multiple null values
    unique: true,
  },
  role: {
    type: String,
    enum: ['customer', 'staff', 'admin', 'super_admin'],
    default: 'customer',
  },
  phone: String,
  dateOfBirth: Date,
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer-not-to-say', ''],
  },
  profileImage: String,
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
  },
  addresses: [{
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    isDefault: {
      type: Boolean,
      default: false,
    },
  }],
  paymentMethods: [{
    type: {
      type: String,
      enum: ['card', 'paypal', 'bank'],
    },
    last4: String,
    expMonth: String,
    expYear: String,
    isDefault: {
      type: Boolean,
      default: false,
    },
  }],
  notificationPreferences: {
    emailNotifications: {
      type: Boolean,
      default: true,
    },
    smsNotifications: {
      type: Boolean,
      default: false,
    },
    orderUpdates: {
      type: Boolean,
      default: true,
    },
    promotions: {
      type: Boolean,
      default: true,
    },
    newsletter: {
      type: Boolean,
      default: true,
    },
  },
  wishlist: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
  }],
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
  passwordResetToken: {
    type: String,
    default: null,
  },
  passwordResetExpires: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Performance indexes
// Note: email already has unique: true in schema definition, so no need to add it again
userSchema.index({ role: 1 }); // Role-based queries
userSchema.index({ createdAt: -1 }); // Sort by registration date
userSchema.index({ isArchived: 1 }); // Filter archived users
userSchema.index({ passwordResetToken: 1 }); // Password reset token lookup

userSchema.pre('save', async function(next) {
  // Only hash password if it's modified and exists (not for OAuth users)
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);

