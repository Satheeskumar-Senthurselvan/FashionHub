const express = require('express');
const Category = require('../models/Category');
const { auth, admin, staff } = require('../middleware/auth');

const router = express.Router();

// Get all categories
router.get('/', async (req, res) => {
  try {
    const { includeArchived = 'false' } = req.query;
    const query = includeArchived === 'true' ? { isArchived: true } : { isArchived: { $ne: true } };
    const categories = await Category.find(query).sort('order');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single category
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get category by slug
router.get('/slug/:slug', async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, isArchived: { $ne: true } });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create category (Admin)
router.post('/', auth, staff, async (req, res) => {
  try {
    const category = new Category(req.body);
    await category.save();
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update category (Admin)
router.put('/:id', auth, staff, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    // Prevent updating archived categories
    if (category.isArchived) {
      return res.status(400).json({ message: 'Cannot update archived category. Please unarchive it first.' });
    }
    
    Object.keys(req.body).forEach((key) => {
      if (key !== '_id' && key !== 'createdAt' && key !== 'isArchived' && key !== 'archivedAt' && key !== 'archivedBy') {
        category[key] = req.body[key];
      }
    });
    
    await category.save();
    res.json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Archive category (Admin) - Soft delete
router.post('/:id/archive', auth, staff, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    category.isArchived = true;
    category.archivedAt = new Date();
    category.archivedBy = req.user.id;
    await category.save();
    
    res.json({ message: 'Category archived successfully', category });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Unarchive category (Admin)
router.post('/:id/unarchive', auth, staff, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    category.isArchived = false;
    category.archivedAt = null;
    category.archivedBy = null;
    await category.save();
    
    res.json({ message: 'Category unarchived successfully', category });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete category (Admin) - Keep for backward compatibility, but prefer archive
router.delete('/:id', auth, staff, async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json({ message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

