const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
    unique: true,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  shortDescription: String,
  price: {
    type: Number,
    required: true,
  },
  compareAtPrice: Number,
  discount: {
    percentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    startDate: Date,
    endDate: Date,
    isActive: {
      type: Boolean,
      default: false,
    },
  },
  images: [{
    url: String,
    alt: String,
    public_id: String, // Cloudinary public_id for deletion
  }],
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  tags: [String],
  variants: [{
    size: String,
    color: String,
    stock: {
      type: Number,
      default: 0,
    },
    sku: String,
  }],
  featured: {
    type: Boolean,
    default: false,
  },
  featuredOrder: {
    type: Number,
    default: 0,
  },
  bestSeller: {
    type: Boolean,
    default: false,
  },
  newArrival: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'draft'],
    default: 'active',
  },
  seo: {
    title: String,
    description: String,
    keywords: [String],
  },
  isArchived: {
    type: Boolean,
    default: false,
  },
  archivedAt: {
    type: Date,
    default: null,
  },
  archivedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Text search index
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

// Performance indexes for common queries
// Note: slug already has unique: true in schema definition, so no need to add it again
productSchema.index({ category: 1, status: 1 }); // Category filtering with status
productSchema.index({ status: 1, featured: 1 }); // Featured products
productSchema.index({ status: 1, bestSeller: 1 }); // Best sellers
productSchema.index({ status: 1, newArrival: 1 }); // New arrivals
productSchema.index({ createdAt: -1 }); // Sort by date
productSchema.index({ price: 1 }); // Price sorting
productSchema.index({ 'variants.stock': 1 }); // Stock queries
productSchema.index({ status: 1, createdAt: -1 }); // Active products by date

// Compound indexes for common query patterns
productSchema.index({ category: 1, status: 1, price: 1 }); // Category + status + price
productSchema.index({ status: 1, featured: 1, createdAt: -1 }); // Featured by date
productSchema.index({ isArchived: 1 }); // Archive status
productSchema.index({ status: 1, isArchived: 1 }); // Status + archive for filtering

module.exports = mongoose.model('Product', productSchema);

