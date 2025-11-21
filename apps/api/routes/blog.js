const express = require('express');
const Blog = require('../models/Blog');
const { auth, admin } = require('../middleware/auth');
const { deleteImage } = require('../utils/cloudinary');

const router = express.Router();

// Get all blog posts
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, category, status = 'published' } = req.query;
    const query = { status };
    if (category) query.category = category;

    const posts = await Blog.find(query)
      .populate('author', 'name')
      .sort('-publishedAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Blog.countDocuments(query);

    res.json({
      posts,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single blog post
router.get('/:id', async (req, res) => {
  try {
    const post = await Blog.findById(req.params.id)
      .populate('author', 'name');
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Increment views
    post.views += 1;
    await post.save();

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get by slug
router.get('/slug/:slug', async (req, res) => {
  try {
    const post = await Blog.findOne({ slug: req.params.slug })
      .populate('author', 'name');
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    post.views += 1;
    await post.save();

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create blog post (Admin)
router.post('/', auth, admin, async (req, res) => {
  try {
    const post = new Blog({
      ...req.body,
      author: req.user.id,
    });
    await post.save();
    res.status(201).json(post);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update blog post (Admin)
router.put('/:id', auth, admin, async (req, res) => {
  try {
    const oldPost = await Blog.findById(req.params.id);
    if (!oldPost) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if featured image changed and delete old one from Cloudinary
    if (oldPost.featuredImage && req.body.featuredImage !== oldPost.featuredImage) {
      const { extractPublicId } = require('../utils/cloudinary');
      const oldImageUrl = oldPost.featuredImage;
      if (oldImageUrl && oldImageUrl.includes('cloudinary.com')) {
        try {
          const publicId = extractPublicId(oldImageUrl);
          if (publicId) {
            await deleteImage(publicId);
            console.log('Deleted old featured image from Cloudinary');
          }
        } catch (error) {
          console.error('Error deleting old featured image:', error);
          // Continue with update even if deletion fails
        }
      }
    }

    const post = await Blog.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    res.json(post);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete blog post (Admin)
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    const post = await Blog.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Delete featured image from Cloudinary if it exists
    if (post.featuredImage && post.featuredImage.includes('cloudinary.com')) {
      try {
        const { extractPublicId } = require('../utils/cloudinary');
        const publicId = extractPublicId(post.featuredImage);
        if (publicId) {
          await deleteImage(publicId);
          console.log('Deleted featured image from Cloudinary');
        }
      } catch (error) {
        console.error('Error deleting featured image:', error);
        // Continue with post deletion even if image deletion fails
      }
    }

    await Blog.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

