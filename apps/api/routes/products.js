const express = require('express');
const Product = require('../models/Product');
const { auth, admin, staff, optionalAuth } = require('../middleware/auth');
const { logActivity, getClientIp, getUserAgent } = require('../utils/activityLogger');
const { deleteImages } = require('../utils/cloudinary');
const { cacheMiddleware, invalidateCache } = require('../utils/cache');

const router = express.Router();

// Get all products (with caching and optimization)
// Public users see only active products, admin/staff can see all
router.get('/', cacheMiddleware(300000), optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      featured,
      bestSeller,
      newArrival,
      search,
      sort = 'createdAt',
      order = 'desc',
      minPrice,
      maxPrice,
    } = req.query;

    // For admin/staff users, allow fetching all products (including inactive/draft)
    // For public users, only show active products
    const query = {};
    
    // Check if user is authenticated and has staff access
    const hasStaffAccess = req.user && (
      req.user.role === 'super_admin' || 
      req.user.role === 'admin' || 
      req.user.role === 'staff'
    );
    
    // Only filter by status for public users, or if explicitly requested
    if (!hasStaffAccess && req.query.status !== 'all') {
      query.status = 'active';
    } else if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }
    
    // Filter archived products - public users never see archived, staff can filter
    if (hasStaffAccess && req.query.includeArchived === 'true') {
      query.isArchived = true;
    } else {
      query.isArchived = { $ne: true };
    }

    if (category) query.category = category;
    if (featured === 'true') query.featured = true;
    if (bestSeller === 'true') query.bestSeller = true;
    if (newArrival === 'true') query.newArrival = true;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (search) {
      query.$text = { $search: search };
    }

    const sortOptions = {};
    sortOptions[sort] = order === 'asc' ? 1 : -1;

    // Use lean() for better performance (returns plain JS objects)
    // Use select() to only fetch needed fields (including discount and variants)
    const products = await Product.find(query)
      .select('name slug description shortDescription price compareAtPrice images category featured bestSeller newArrival status createdAt discount variants stock isArchived archivedAt archivedBy')
      .populate('category', 'name slug')
      .sort(sortOptions)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .lean()
      .exec();

    // Use estimatedDocumentCount for better performance on large collections
    // Or use countDocuments if exact count is needed
    const total = await Product.countDocuments(query);

    res.json({
      products,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message, requestId: req.id });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Convert to plain object to add reviews separately if needed
    const productObj = product.toObject ? product.toObject() : product;
    
    res.json({ product: productObj });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ message: error.message || 'Error fetching product' });
  }
});

// Get product by slug (with caching)
router.get('/slug/:slug', cacheMiddleware(600000), async (req, res) => {
  try {
    // Use lean() and select() for better performance
    const product = await Product.findOne({ slug: req.params.slug, status: 'active', isArchived: { $ne: true } })
      .select('-__v') // Exclude version key
      .populate('category', 'name slug')
      .lean()
      .exec();

    if (!product) {
      return res.status(404).json({ message: 'Product not found', requestId: req.id });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message, requestId: req.id });
  }
});

// Create product (Staff, Admin, Super Admin) - invalidate cache
router.post('/', auth, staff, async (req, res) => {
  try {
    // Clean up discount object - remove undefined values
    if (req.body.discount) {
      const discount = { ...req.body.discount }
      Object.keys(discount).forEach(key => {
        if (discount[key] === undefined) {
          delete discount[key]
        }
      })
      req.body.discount = discount
      
      // Ensure percentage is a number
      if (discount.percentage !== undefined) {
        discount.percentage = Number(discount.percentage) || 0
      }
      
      // Ensure isActive is a boolean
      if (discount.isActive !== undefined) {
        discount.isActive = Boolean(discount.isActive)
      }
    }
    
    const product = new Product(req.body);
    await product.save();
    
    // Populate category and ensure discount is included in response
    await product.populate('category', 'name slug');
    
    // Log discount for debugging
    if (req.body.discount) {
      console.log('Creating product with discount:', {
        productId: product._id,
        discount: req.body.discount,
        savedDiscount: product.discount
      });
    }
    
    // Log activity
    await logActivity({
      userId: req.user.id,
      action: 'product.created',
      entityType: 'product',
      entityId: product._id.toString(),
      description: `${req.user.name} created product "${product.name}"`,
      metadata: { productId: product._id, productName: product.name },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    // Invalidate all product-related caches
    invalidateCache('/api/products');
    invalidateCache('products');
    
    if (product.slug) {
      invalidateCache(`/api/products/slug/${product.slug}`);
      invalidateCache(`products/slug/${product.slug}`);
    }
    
    // Clear cache completely to ensure fresh data
    const { cache } = require('../utils/cache');
    const stats = cache.getStats();
    for (const key of stats.keys) {
      if (key.includes('products') || key.includes('/api/products')) {
        cache.delete(key);
      }
    }
    
    // Convert to plain object to ensure discount is included
    const productObj = product.toObject ? product.toObject() : product;
    
    res.status(201).json(productObj);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(400).json({ message: error.message });
  }
});

// Update product (Admin)
router.put('/:id', auth, staff, async (req, res) => {
  try {
    const oldProduct = await Product.findById(req.params.id);
    if (!oldProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    // Prevent updating archived products
    if (oldProduct.isArchived) {
      return res.status(400).json({ message: 'Cannot update archived product. Please unarchive it first.' });
    }

    // Helper function to extract public_id from image object or URL
    const getPublicId = (img) => {
      if (typeof img === 'string') {
        // If it's a URL string, try to extract public_id
        if (img.includes('cloudinary.com')) {
          const { extractPublicId } = require('../utils/cloudinary');
          return extractPublicId(img);
        }
        return null;
      }
      // If it's an object, use public_id or extract from URL
      if (img.public_id) {
        return img.public_id;
      }
      if (img.url && img.url.includes('cloudinary.com')) {
        const { extractPublicId } = require('../utils/cloudinary');
        return extractPublicId(img.url);
      }
      return null;
    };

    // Get old image public_ids (handle both object and string formats)
    const oldImagePublicIds = (oldProduct.images || [])
      .map(getPublicId)
      .filter(Boolean);

    // Get new image public_ids (handle both object and string formats)
    const newImagePublicIds = (req.body.images || [])
      .map(getPublicId)
      .filter(Boolean);

    // Also check by URL for images without public_id
    const oldImageUrls = (oldProduct.images || [])
      .map(img => typeof img === 'string' ? img : img.url)
      .filter(Boolean);

    const newImageUrls = (req.body.images || [])
      .map(img => typeof img === 'string' ? img : img.url)
      .filter(Boolean);

    // Find images to delete (in old but not in new)
    // Check both by public_id and by URL
    const imagesToDelete = oldImagePublicIds.filter(
      publicId => !newImagePublicIds.includes(publicId)
    );

    // Also find images by URL that don't have public_id
    const imagesToDeleteByUrl = oldImageUrls.filter(
      url => !newImageUrls.includes(url) && url.includes('cloudinary.com')
    );

    // Extract public_ids from URLs that need to be deleted
    const { extractPublicId } = require('../utils/cloudinary');
    const publicIdsFromUrls = imagesToDeleteByUrl
      .map(url => extractPublicId(url))
      .filter(Boolean);

    // Combine all public_ids to delete
    const allPublicIdsToDelete = [...imagesToDelete, ...publicIdsFromUrls];

    // Delete removed images from Cloudinary
    if (allPublicIdsToDelete.length > 0) {
      try {
        await deleteImages(allPublicIdsToDelete);
        console.log(`Deleted ${allPublicIdsToDelete.length} image(s) from Cloudinary`);
      } catch (error) {
        console.error('Error deleting images from Cloudinary:', error);
        // Continue with update even if Cloudinary deletion fails
      }
    }

    // Handle discount field - if undefined, don't update it (preserve existing)
    const updateData = { ...req.body, updatedAt: Date.now() }
    
    // If discount is explicitly set to null/undefined, remove it
    // Otherwise, preserve existing discount if not provided
    if (req.body.discount === null || req.body.discount === undefined) {
      // Only remove discount if explicitly set to null
      if (req.body.hasOwnProperty('discount') && req.body.discount === null) {
        updateData.discount = null
      } else {
        // Don't include discount in update if not provided
        delete updateData.discount
      }
    }
    
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('category', 'name slug');
    
    // Log discount for debugging
    if (req.body.discount) {
      console.log('Updating product with discount:', {
        productId: req.params.id,
        discount: req.body.discount,
        savedProduct: product.discount
      });
    }
    
    // Log activity
    await logActivity({
      userId: req.user.id,
      action: 'product.updated',
      entityType: 'product',
      entityId: product._id.toString(),
      description: `${req.user.name} updated product "${product.name}"`,
      metadata: { productId: product._id, productName: product.name },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    // Invalidate all product-related caches
    // Clear all product list caches (with any query params)
    invalidateCache('/api/products');
    invalidateCache('products');
    
    // Clear single product cache
    invalidateCache(`/api/products/${req.params.id}`);
    invalidateCache(`products/${req.params.id}`);
    
    // Clear slug-based caches
    if (product.slug) {
      invalidateCache(`/api/products/slug/${product.slug}`);
      invalidateCache(`products/slug/${product.slug}`);
    }
    if (oldProduct && oldProduct.slug && oldProduct.slug !== product.slug) {
      invalidateCache(`/api/products/slug/${oldProduct.slug}`);
      invalidateCache(`products/slug/${oldProduct.slug}`);
    }
    
    // Clear cache completely to ensure fresh data
    const { cache } = require('../utils/cache');
    const stats = cache.getStats();
    for (const key of stats.keys) {
      if (key.includes('products') || key.includes('/api/products')) {
        cache.delete(key);
      }
    }
    
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Archive product (Admin) - Soft delete
router.post('/:id/archive', auth, staff, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    product.isArchived = true;
    product.archivedAt = new Date();
    product.archivedBy = req.user.id;
    // Also set status to inactive when archiving
    product.status = 'inactive';
    await product.save();
    
    // Log activity
    await logActivity({
      userId: req.user.id,
      action: 'product.archived',
      entityType: 'product',
      entityId: product._id.toString(),
      description: `${req.user.name} archived product "${product.name}"`,
      metadata: { productId: product._id, productName: product.name },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    // Invalidate all product-related caches
    invalidateCache('/api/products');
    invalidateCache('products');
    if (product.slug) {
      invalidateCache(`/api/products/slug/${product.slug}`);
      invalidateCache(`products/slug/${product.slug}`);
    }
    
    res.json({ message: 'Product archived successfully', product });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Unarchive product (Admin)
router.post('/:id/unarchive', auth, staff, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    product.isArchived = false;
    product.archivedAt = null;
    product.archivedBy = null;
    // Set status to active when unarchiving (industry standard: unarchived products should be active)
    product.status = 'active';
    await product.save();
    
    // Log activity
    await logActivity({
      userId: req.user.id,
      action: 'product.unarchived',
      entityType: 'product',
      entityId: product._id.toString(),
      description: `${req.user.name} unarchived product "${product.name}"`,
      metadata: { productId: product._id, productName: product.name },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    // Invalidate all product-related caches
    invalidateCache('/api/products');
    invalidateCache('products');
    if (product.slug) {
      invalidateCache(`/api/products/slug/${product.slug}`);
      invalidateCache(`products/slug/${product.slug}`);
    }
    
    res.json({ message: 'Product unarchived successfully', product });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete product (Admin)
router.delete('/:id', auth, staff, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    // Get all image public_ids to delete from Cloudinary
    const imagePublicIds = (product.images || [])
      .map(img => img.public_id)
      .filter(Boolean);

    // Delete images from Cloudinary
    if (imagePublicIds.length > 0) {
      try {
        await deleteImages(imagePublicIds);
        console.log(`Deleted ${imagePublicIds.length} image(s) from Cloudinary`);
      } catch (error) {
        console.error('Error deleting images from Cloudinary:', error);
        // Continue with product deletion even if Cloudinary deletion fails
      }
    }
    
    const productName = product.name;
    const productSlug = product.slug;
    await Product.findByIdAndDelete(req.params.id);
    
    // Log activity
    await logActivity({
      userId: req.user.id,
      action: 'product.deleted',
      entityType: 'product',
      entityId: req.params.id,
      description: `${req.user.name} deleted product "${productName}"`,
      metadata: { productId: req.params.id, productName },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    // Invalidate all product-related caches
    invalidateCache('/api/products');
    invalidateCache('products');
    
    if (productSlug) {
      invalidateCache(`/api/products/slug/${productSlug}`);
      invalidateCache(`products/slug/${productSlug}`);
    }
    
    // Clear cache completely to ensure fresh data
    const { cache } = require('../utils/cache');
    const stats = cache.getStats();
    for (const key of stats.keys) {
      if (key.includes('products') || key.includes('/api/products')) {
        cache.delete(key);
      }
    }
    
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

