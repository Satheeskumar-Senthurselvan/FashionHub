const express = require('express');
const Blog = require('../models/Blog');
const { auth, admin } = require('../middleware/auth');
const { deleteImage } = require('../utils/cloudinary');
const { sanitizeBlogContent, sanitizePlainText } = require('../utils/sanitize');

const router = express.Router();

// Get all blog posts
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, category, status = 'published', includeArchived = 'false' } = req.query;
    const query = { status };
    if (category) query.category = category;
    
    // Filter archived posts based on includeArchived parameter
    if (includeArchived === 'true') {
      query.isArchived = true;
    } else {
      query.isArchived = { $ne: true };
    }

    const posts = await Blog.find(query)
      .populate('author', 'name')
      .sort('-publishedAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Blog.countDocuments(query);

    // Sanitize posts before sending (defense in depth)
    const sanitizedPosts = posts.map(post => ({
      ...post.toObject(),
      content: sanitizeBlogContent(post.content),
      title: sanitizePlainText(post.title),
      excerpt: post.excerpt ? sanitizePlainText(post.excerpt) : post.excerpt,
    }));

    res.json({
      posts: sanitizedPosts,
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
    const post = await Blog.findOne({ _id: req.params.id, isArchived: { $ne: true } })
      .populate('author', 'name');
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Increment views
    post.views += 1;
    await post.save();

    // Sanitize content before sending to client (defense in depth)
    const sanitizedPost = {
      ...post.toObject(),
      content: sanitizeBlogContent(post.content),
      title: sanitizePlainText(post.title),
      excerpt: post.excerpt ? sanitizePlainText(post.excerpt) : post.excerpt,
    };

    res.json(sanitizedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get by slug
router.get('/slug/:slug', async (req, res) => {
  try {
    const post = await Blog.findOne({ slug: req.params.slug, isArchived: { $ne: true } })
      .populate('author', 'name');
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    post.views += 1;
    await post.save();

    // Sanitize content before sending to client (defense in depth)
    const sanitizedPost = {
      ...post.toObject(),
      content: sanitizeBlogContent(post.content),
      title: sanitizePlainText(post.title),
      excerpt: post.excerpt ? sanitizePlainText(post.excerpt) : post.excerpt,
    };

    res.json(sanitizedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create blog post (Admin)
router.post('/', auth, admin, async (req, res) => {
  try {
    // Sanitize content before saving
    const sanitizedData = {
      ...req.body,
      content: sanitizeBlogContent(req.body.content),
      title: sanitizePlainText(req.body.title),
      excerpt: req.body.excerpt ? sanitizePlainText(req.body.excerpt) : req.body.excerpt,
    };

    const post = new Blog({
      ...sanitizedData,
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
    
    // Prevent updating archived posts
    if (oldPost.isArchived) {
      return res.status(400).json({ message: 'Cannot update archived post. Please unarchive it first.' });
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

    // Sanitize content before updating
    const sanitizedData = {
      ...req.body,
      content: req.body.content ? sanitizeBlogContent(req.body.content) : undefined,
      title: req.body.title ? sanitizePlainText(req.body.title) : undefined,
      excerpt: req.body.excerpt ? sanitizePlainText(req.body.excerpt) : undefined,
      updatedAt: Date.now(),
    };

    // Remove undefined values
    Object.keys(sanitizedData).forEach(key => {
      if (sanitizedData[key] === undefined) {
        delete sanitizedData[key];
      }
    });

    const post = await Blog.findByIdAndUpdate(
      req.params.id,
      sanitizedData,
      { new: true, runValidators: true }
    );
    
    res.json(post);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Archive blog post (Admin) - Soft delete
router.post('/:id/archive', auth, admin, async (req, res) => {
  try {
    const post = await Blog.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    post.isArchived = true;
    post.archivedAt = new Date();
    post.archivedBy = req.user.id;
    await post.save();
    
    res.json({ message: 'Post archived successfully', post });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Unarchive blog post (Admin)
router.post('/:id/unarchive', auth, admin, async (req, res) => {
  try {
    const post = await Blog.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    post.isArchived = false;
    post.archivedAt = null;
    post.archivedBy = null;
    await post.save();
    
    res.json({ message: 'Post unarchived successfully', post });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete blog post (Admin) - Keep for backward compatibility, but prefer archive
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

