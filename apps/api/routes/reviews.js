const express = require('express');
const Review = require('../models/Review');
const { auth, admin } = require('../middleware/auth');
const { validateReview } = require('../middleware/validation');

const router = express.Router();

// Get reviews for a product
router.get('/product/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({
      product: req.params.productId,
      status: 'approved',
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

// Get all reviews (Admin)
router.get('/', auth, admin, async (req, res) => {
  try {
    const reviews = await Review.find()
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
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.json(review);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete review (Admin)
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

