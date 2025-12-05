const express = require('express');
const Review = require('../models/Review');
const { auth, admin } = require('../middleware/auth');
const { validateReview } = require('../middleware/validation');
const { isConnected } = require('../config/database');

const router = express.Router();

// Get reviews for a product
router.get('/product/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({
      product: req.params.productId,
      status: 'approved',
      isArchived: { $ne: true },
    })
      .populate('user', 'name')
      .sort('-createdAt')
      .lean();
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to fetch reviews',
      message: error.message,
      requestId: req.id,
    });
  }
});

// Create review
router.post('/', auth, validateReview, async (req, res) => {
  try {
    // Check if user has already reviewed this product
    const existingReview = await Review.findOne({
      product: req.body.product,
      user: req.user.id,
    });

    if (existingReview) {
      return res.status(400).json({ 
        error: 'You have already reviewed this product',
        message: 'You can only submit one review per product.',
        requestId: req.id,
      });
    }

    const review = new Review({
      ...req.body,
      user: req.user.id,
      status: 'pending', // Reviews need admin approval
    });
    
    await review.save();
    
    // Populate user info for response
    await review.populate('user', 'name');
    
    res.status(201).json({
      ...review.toObject(),
      message: 'Review submitted successfully. It will be visible after approval.',
    });
  } catch (error) {
    res.status(400).json({ 
      error: 'Failed to create review',
      message: error.message,
      requestId: req.id,
    });
  }
});

// Batch get review counts for multiple products (Public)
router.post('/counts/batch', async (req, res) => {
  try {
    // Check if database is connected
    if (!isConnected()) {
      console.error('Database not connected. Cannot fetch review counts.');
      return res.status(503).json({ 
        error: 'Database not available',
        message: 'The database connection is not available. Please try again later.',
      });
    }
    
    const { productIds } = req.body;
    
    if (!Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({ 
        error: 'Invalid request',
        message: 'productIds must be a non-empty array',
      });
    }
    
    // Limit to 50 products per request to prevent abuse
    const limitedIds = productIds.slice(0, 50);
    
    // Aggregate review counts for all products in one query
    const reviewCounts = await Review.aggregate([
      {
        $match: {
          product: { $in: limitedIds },
          status: 'approved',
          isArchived: { $ne: true },
        }
      },
      {
        $group: {
          _id: '$product',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Convert to object format for easy lookup
    const countsMap = {};
    reviewCounts.forEach((item) => {
      countsMap[item._id.toString()] = item.count;
    });
    
    // Ensure all requested product IDs are in the response (with 0 if no reviews)
    const result = {};
    limitedIds.forEach((productId) => {
      const id = productId.toString();
      result[id] = countsMap[id] || 0;
    });
    
    res.json({ counts: result });
  } catch (error) {
    console.error('Error fetching batch review counts:', error);
    res.status(500).json({ 
      error: 'Failed to fetch review counts',
      message: error.message,
    });
  }
});

// Get approved reviews for testimonials (Public)
router.get('/testimonials', async (req, res) => {
  try {
    // Check if database is connected
    if (!isConnected()) {
      console.error('Database not connected. Cannot fetch testimonials.');
      return res.status(503).json({ 
        error: 'Database not available',
        message: 'The database connection is not available. Please try again later.',
      });
    }
    
    const limit = parseInt(req.query.limit) || 10;
    const reviews = await Review.find({
      status: 'approved',
      rating: { $gte: 4 }, // Only show 4+ star reviews
      isArchived: { $ne: true },
    })
      .populate('user', 'name email role')
      .populate('product', 'name images')
      .sort('-createdAt')
      .limit(limit)
      .lean();
    
    // Return reviews in a consistent format
    res.json(reviews);
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    res.status(500).json({ 
      error: 'Failed to fetch testimonials',
      message: error.message,
    });
  }
});

// Get all reviews (Admin)
router.get('/', auth, admin, async (req, res) => {
  try {
    const { includeArchived = 'false' } = req.query;
    const query = includeArchived === 'true' ? { isArchived: true } : { isArchived: { $ne: true } };
    const reviews = await Review.find(query)
      .populate('product', 'name')
      .populate('user', 'name email')
      .sort('-createdAt');
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update review status (Admin)
router.put('/:id', auth, admin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Prevent updating archived reviews
    if (review.isArchived) {
      return res.status(400).json({ message: 'Cannot update archived review. Please unarchive it first.' });
    }
    
    Object.keys(req.body).forEach((key) => {
      if (key !== '_id' && key !== 'createdAt' && key !== 'isArchived' && key !== 'archivedAt' && key !== 'archivedBy') {
        review[key] = req.body[key];
      }
    });
    
    await review.save();
    res.json(review);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Create review as admin (Admin only - can create for any user/product)
router.post('/admin', auth, admin, async (req, res) => {
  try {
    const { product, user, rating, title, comment, status } = req.body;

    if (!product || !user || !comment || !rating) {
      return res.status(400).json({ message: 'Product, user, comment, and rating are required' });
    }

    // Check if review already exists for this product/user combination
    const existingReview = await Review.findOne({
      product,
      user,
    });

    if (existingReview) {
      return res.status(400).json({ 
        message: 'A review already exists for this product and user combination.' 
      });
    }

    const review = new Review({
      product,
      user,
      rating,
      comment,
      title: title || '',
      status: status || 'approved',
    });
    
    await review.save();
    
    // Populate for response
    await review.populate('user', 'name email');
    await review.populate('product', 'name');
    
    res.status(201).json({
      ...review.toObject(),
      message: 'Review created successfully',
    });
  } catch (error) {
    console.error('Error creating review as admin:', error);
    res.status(400).json({ 
      message: error.message || 'Failed to create review',
    });
  }
});

// Archive review (Admin) - Soft delete
router.post('/:id/archive', auth, admin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    review.isArchived = true;
    review.archivedAt = new Date();
    review.archivedBy = req.user.id;
    await review.save();
    
    res.json({ message: 'Review archived successfully', review });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Unarchive review (Admin)
router.post('/:id/unarchive', auth, admin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    review.isArchived = false;
    review.archivedAt = null;
    review.archivedBy = null;
    await review.save();
    
    res.json({ message: 'Review unarchived successfully', review });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete review (Admin) - Keep for backward compatibility, but prefer archive
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.json({ message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

