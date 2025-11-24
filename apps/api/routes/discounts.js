const express = require('express')
const router = express.Router()
const Discount = require('../models/Discount')
const { auth, admin, optionalAuth } = require('../middleware/auth')
const { body, validationResult } = require('express-validator')
const { logActivity } = require('../utils/activityLogger')

// Get all discounts (admin only)
router.get('/', auth, admin, async (req, res) => {
  try {
    const discounts = await Discount.find()
      .populate('productIds', 'name')
      .populate('categoryIds', 'name')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
    
    res.json({ discounts })
  } catch (error) {
    console.error('Error fetching discounts:', error)
    res.status(500).json({ message: 'Error fetching discounts' })
  }
})

// Get active discounts (public)
router.get('/active', async (req, res) => {
  try {
    const now = new Date()
    const discounts = await Discount.find({
      status: 'active',
      startDate: { $lte: now },
      endDate: { $gte: now },
    })
      .select('code name description type value minPurchase maxDiscount endDate isFlashSale')
      .sort({ priority: -1, createdAt: -1 })
    
    res.json({ discounts })
  } catch (error) {
    console.error('Error fetching active discounts:', error)
    res.status(500).json({ message: 'Error fetching active discounts' })
  }
})

// Get flash sales
router.get('/flash-sales', async (req, res) => {
  try {
    const now = new Date()
    const flashSales = await Discount.find({
      isFlashSale: true,
      status: 'active',
      startDate: { $lte: now },
      endDate: { $gte: now },
    })
      .select('code name description type value endDate')
      .sort({ priority: -1 })
      .limit(5)
    
    res.json({ flashSales })
  } catch (error) {
    console.error('Error fetching flash sales:', error)
    res.status(500).json({ message: 'Error fetching flash sales' })
  }
})

// Test endpoint to verify route is accessible
router.get('/test', (req, res) => {
  res.json({ message: 'Discounts route is working', timestamp: new Date().toISOString() })
})

// Validate discount code
router.post('/validate', optionalAuth, async (req, res) => {
  try {
    // Prefer userId from authenticated session (more secure), fallback to request body for guest users
    const userId = req.userId || req.body.userId || null
    
    console.log('[Discounts] ===== VALIDATION REQUEST RECEIVED =====')
    console.log('[Discounts] Validation request received:', {
      code: req.body.code,
      userId: userId || 'guest',
      userIdSource: req.userId ? 'authenticated_session' : req.body.userId ? 'request_body' : 'guest',
      cartTotal: req.body.cartTotal,
      productCount: req.body.productIds?.length || 0,
    })
    
    const { code, cartTotal, productIds } = req.body
    
    if (!code) {
      return res.status(400).json({ 
        valid: false,
        message: 'Discount code is required' 
      })
    }
    
    const discount = await Discount.findOne({ code: code.toUpperCase() })
    
    if (!discount) {
      console.log('[Discounts] Discount code not found:', code.toUpperCase())
      return res.status(200).json({ 
        valid: false,
        message: 'Invalid discount code' 
      })
    }
    
    console.log('[Discounts] Discount found:', {
      code: discount.code,
      status: discount.status,
      startDate: discount.startDate,
      endDate: discount.endDate,
      now: new Date(),
      applicableTo: discount.applicableTo,
      userIds: discount.userIds?.map(id => id.toString()),
      userLimit: discount.userLimit,
      usedCount: discount.usedCount,
      usageLimit: discount.usageLimit,
      minPurchase: discount.minPurchase,
      productIds: discount.productIds?.map(id => id.toString()),
    })
    
    // Validate discount
    const validation = discount.isValid(userId || null, cartTotal || 0, productIds || [])
    
    console.log('[Discounts] Validation result:', validation)
    
    if (!validation.valid) {
      console.log('[Discounts] Validation failed:', validation.message)
      return res.status(200).json({ 
        valid: false,
        message: validation.message || 'Invalid discount code'
      })
    }
    
    // Calculate discount amount
    const discountAmount = discount.calculateDiscount(cartTotal || 0)
    
    console.log('[Discounts] Validation successful:', {
      code: discount.code,
      amount: discountAmount,
      userId: userId || 'guest'
    })
    
    res.json({
      valid: true,
      discount: {
        id: discount._id,
        code: discount.code,
        name: discount.name,
        type: discount.type,
        value: discount.value,
        amount: discountAmount,
        isFlashSale: discount.isFlashSale,
      },
    })
  } catch (error) {
    console.error('[Discounts] Error validating discount:', error)
    console.error('[Discounts] Error stack:', error.stack)
    res.status(500).json({ 
      valid: false,
      message: 'Error validating discount code. Please try again.' 
    })
  }
})

// Apply discount (increment usage)
router.post('/apply', async (req, res) => {
  try {
    const { code, userId } = req.body
    
    const discount = await Discount.findOne({ code: code.toUpperCase() })
    
    if (!discount) {
      return res.status(404).json({ message: 'Invalid discount code' })
    }
    
    // Increment usage count
    discount.usedCount += 1
    await discount.save()
    
    res.json({ success: true, message: 'Discount applied successfully' })
  } catch (error) {
    console.error('Error applying discount:', error)
    res.status(500).json({ message: 'Error applying discount' })
  }
})

// Create discount (admin only)
router.post(
  '/',
  auth,
  admin,
  [
    body('code').trim().notEmpty().withMessage('Code is required'),
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('type').isIn(['percentage', 'fixed', 'free_shipping']).withMessage('Invalid discount type'),
    body('value').isNumeric().withMessage('Value must be a number'),
    body('startDate').isISO8601().withMessage('Invalid start date'),
    body('endDate').isISO8601().withMessage('Invalid end date'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }
      
      const discountData = {
        ...req.body,
        code: req.body.code.toUpperCase().trim(),
        createdBy: req.user.id,
      }
      
      // Check if code already exists
      const existing = await Discount.findOne({ code: discountData.code })
      if (existing) {
        return res.status(400).json({ message: 'Discount code already exists' })
      }
      
      const discount = new Discount(discountData)
      await discount.save()
      
      await logActivity({
        userId: req.user.id,
        action: 'discount.created',
        entityType: 'discount',
        description: `Created discount code: ${discount.code}`,
        metadata: { discountId: discount._id },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      })
      
      res.status(201).json({ discount })
    } catch (error) {
      console.error('Error creating discount:', error)
      res.status(500).json({ message: 'Error creating discount' })
    }
  }
)

// Update discount (admin only)
router.put('/:id', auth, admin, async (req, res) => {
  try {
    const discount = await Discount.findById(req.params.id)
    
    if (!discount) {
      return res.status(404).json({ message: 'Discount not found' })
    }
    
    // Update fields
    Object.keys(req.body).forEach((key) => {
      if (key !== '_id' && key !== 'createdAt' && key !== 'updatedAt') {
        discount[key] = req.body[key]
      }
    })
    
    if (req.body.code) {
      discount.code = req.body.code.toUpperCase().trim()
    }
    
    await discount.save()
    
    await logActivity({
      userId: req.user.id,
      action: 'discount.updated',
      entityType: 'discount',
      description: `Updated discount code: ${discount.code}`,
      metadata: { discountId: discount._id },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    })
    
    res.json({ discount })
  } catch (error) {
    console.error('Error updating discount:', error)
    res.status(500).json({ message: 'Error updating discount' })
  }
})

// Delete discount (admin only)
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    const discount = await Discount.findById(req.params.id)
    
    if (!discount) {
      return res.status(404).json({ message: 'Discount not found' })
    }
    
    await discount.deleteOne()
    
    await logActivity({
      userId: req.user.id,
      action: 'discount.deleted',
      entityType: 'discount',
      description: `Deleted discount code: ${discount.code}`,
      metadata: { discountId: discount._id },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    })
    
    res.json({ message: 'Discount deleted successfully' })
  } catch (error) {
    console.error('Error deleting discount:', error)
    res.status(500).json({ message: 'Error deleting discount' })
  }
})

module.exports = router

