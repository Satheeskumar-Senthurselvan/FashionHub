const express = require('express')
const router = express.Router()
const Promotion = require('../models/Promotion')
const { auth, admin } = require('../middleware/auth')
const { body, validationResult } = require('express-validator')
const { logActivity } = require('../utils/activityLogger')
const { syncPromotionDiscount, syncAllPromotionDiscounts } = require('../utils/syncPromotionDiscount')

// Helper function to check if MongoDB is connected
function isMongoConnected() {
  const mongoose = require('mongoose')
  return mongoose.connection.readyState === 1 // 1 = connected
}

// Helper function to automatically deactivate expired promotions
async function deactivateExpiredPromotions() {
  try {
    // Check if MongoDB is connected before attempting operations
    if (!isMongoConnected()) {
      console.log('[Promotions] MongoDB not connected, skipping deactivation check')
      return null
    }
    
    const now = new Date()
    const result = await Promotion.updateMany(
      {
        status: 'active',
        endDate: { $lt: now },
        isArchived: { $ne: true }
      },
      {
        $set: { status: 'inactive' }
      }
    )
    if (result.modifiedCount > 0) {
      console.log(`[Promotions] Automatically deactivated ${result.modifiedCount} expired promotions`)
    }
    return result
  } catch (error) {
    // Only log error if it's not a connection issue
    if (error.name !== 'MongooseError' || !error.message.includes('before initial connection')) {
      console.error('[Promotions] Error deactivating expired promotions:', error)
    }
    return null
  }
}

// Get all promotions (admin only)
router.get('/', auth, admin, async (req, res) => {
  try {
    // Automatically deactivate expired promotions before fetching
    await deactivateExpiredPromotions()
    
    const Discount = require('../models/Discount')
    const { includeArchived = 'false' } = req.query
    // If includeArchived is true, show only archived promotions. Otherwise, show only non-archived promotions.
    const query = includeArchived === 'true' ? { isArchived: true } : { isArchived: { $ne: true } }
    const promotions = await Promotion.find(query)
      .populate('createdBy', 'name email')
      .sort({ priority: -1, createdAt: -1 })
      .lean()
    
    // Fetch discount details for promotions with discountCode
    const promotionsWithDiscounts = await Promise.all(
      promotions.map(async (promotion) => {
        if (promotion.discountCode) {
          const discount = await Discount.findOne({ code: promotion.discountCode.toUpperCase() })
          if (discount) {
            return {
              ...promotion,
              discountType: discount.type,
              discountValue: discount.value,
              minPurchase: discount.minPurchase,
              maxDiscount: discount.maxDiscount,
              usageLimit: discount.usageLimit,
            }
          }
        }
        return promotion
      })
    )
    
    res.json({ promotions: promotionsWithDiscounts })
  } catch (error) {
    console.error('Error fetching promotions:', error)
    res.status(500).json({ message: 'Error fetching promotions' })
  }
})

// Get active promotions (public)
router.get('/active', async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (!isMongoConnected()) {
      return res.status(503).json({ 
        message: 'Database connection not available',
        promotions: [] 
      })
    }
    
    // Automatically deactivate expired promotions before fetching
    await deactivateExpiredPromotions()
    
    const now = new Date()
    const { type, displayOn } = req.query
    
    // Build base query - check status and date range
    // We want promotions that:
    // - Status is 'active'
    // - Haven't ended yet (endDate >= now)
    // - We'll include promotions that haven't started yet too, so components can show "Starts in X"
    const query = {
      status: 'active',
      endDate: { $gte: now }, // Only check that it hasn't ended
      isArchived: { $ne: true }, // Exclude archived promotions
    }
    
    if (type) {
      query.type = type
    }
    
    // Build displayOn query separately to avoid conflicts
    let displayOnQuery = {}
    if (displayOn) {
      // displayOn is an array in the model, so we need to check if the array contains the value or 'all'
      // Also include promotions where displayOn is not set (null, empty, or doesn't exist)
      displayOnQuery = {
        $or: [
          { displayOn: { $in: [displayOn, 'all'] } },
          { displayOn: { $exists: false } },
          { displayOn: { $size: 0 } },
          { displayOn: null },
          { displayOn: [] }
        ]
      }
    }
    
    // Combine queries
    const finalQuery = displayOn ? { ...query, ...displayOnQuery } : query
    
    // Debug logging
    console.log('[Promotions API] Query params:', { type, displayOn, now })
    console.log('[Promotions API] Final query:', JSON.stringify(finalQuery, null, 2))
    
    const promotions = await Promotion.find(finalQuery)
      .select('title description type image link discountCode startDate endDate priority displayOn isActive discountType discountValue')
      .sort({ priority: -1, createdAt: -1 })
      .lean()
    
    console.log('[Promotions API] Found promotions:', promotions.length)
    if (promotions.length > 0) {
      console.log('[Promotions API] Sample promotion:', {
        title: promotions[0].title,
        type: promotions[0].type,
        status: promotions[0].status,
        endDate: promotions[0].endDate,
        displayOn: promotions[0].displayOn
      })
    }
    
    // For promotions with discountCode, fetch discount details
    const promotionsWithDiscounts = await Promise.all(
      promotions.map(async (promotion) => {
        if (promotion.discountCode) {
          const Discount = require('../models/Discount')
          const discount = await Discount.findOne({ code: promotion.discountCode.toUpperCase() })
          if (discount) {
            return {
              ...promotion,
              discountType: discount.type,
              discountValue: discount.value,
            }
          }
        }
        return promotion
      })
    )
    
    res.json({ promotions: promotionsWithDiscounts })
  } catch (error) {
    console.error('Error fetching active promotions:', error)
    res.status(500).json({ message: 'Error fetching active promotions', error: error.message })
  }
})

// Track promotion view
router.post('/:id/view', async (req, res) => {
  try {
    await Promotion.findByIdAndUpdate(req.params.id, {
      $inc: { viewCount: 1 },
    })
    res.json({ success: true })
  } catch (error) {
    console.error('Error tracking view:', error)
    res.status(500).json({ message: 'Error tracking view' })
  }
})

// Track promotion click
router.post('/:id/click', async (req, res) => {
  try {
    await Promotion.findByIdAndUpdate(req.params.id, {
      $inc: { clickCount: 1 },
    })
    res.json({ success: true })
  } catch (error) {
    console.error('Error tracking click:', error)
    res.status(500).json({ message: 'Error tracking click' })
  }
})

// Create promotion (admin only)
router.post(
  '/',
  auth,
  admin,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('type').isIn(['banner', 'popup', 'badge', 'flash_sale', 'limited_offer']).withMessage('Invalid promotion type'),
    body('startDate').isISO8601().withMessage('Invalid start date'),
    body('endDate').isISO8601().withMessage('Invalid end date'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }
      
      const promotion = new Promotion({
        ...req.body,
        createdBy: req.user.id,
      })
      
      await promotion.save()
      
      // Sync discount if discountCode is provided
      if (promotion.discountCode) {
        await syncPromotionDiscount(promotion, req.user.id)
      }
      
      await logActivity({
        userId: req.user.id,
        action: 'promotion.created',
        entityType: 'promotion',
        description: `Created promotion: ${promotion.title}`,
        metadata: { promotionId: promotion._id },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      })
      
      res.status(201).json({ promotion })
    } catch (error) {
      console.error('Error creating promotion:', error)
      res.status(500).json({ message: 'Error creating promotion' })
    }
  }
)

// Update promotion (admin only)
router.put('/:id', auth, admin, async (req, res) => {
  try {
    const promotion = await Promotion.findById(req.params.id)
    
    if (!promotion) {
      return res.status(404).json({ message: 'Promotion not found' })
    }
    
    Object.keys(req.body).forEach((key) => {
      if (key !== '_id' && key !== 'createdAt' && key !== 'updatedAt') {
        promotion[key] = req.body[key]
      }
    })
    
    await promotion.save()
    
    // Sync discount if discountCode is provided
    if (promotion.discountCode) {
      await syncPromotionDiscount(promotion, req.user.id)
    }
    
    await logActivity({
      userId: req.user.id,
      action: 'promotion.updated',
      entityType: 'promotion',
      description: `Updated promotion: ${promotion.title}`,
      metadata: { promotionId: promotion._id },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    })
    
    res.json({ promotion })
  } catch (error) {
    console.error('Error updating promotion:', error)
    res.status(500).json({ message: 'Error updating promotion' })
  }
})

// Archive promotion (admin only) - Soft delete
router.post('/:id/archive', auth, admin, async (req, res) => {
  try {
    const promotion = await Promotion.findById(req.params.id)
    
    if (!promotion) {
      return res.status(404).json({ message: 'Promotion not found' })
    }
    
    promotion.isArchived = true
    promotion.archivedAt = new Date()
    promotion.archivedBy = req.user.id
    // Also set status to inactive when archiving
    promotion.status = 'inactive'
    await promotion.save()
    
    await logActivity({
      userId: req.user.id,
      action: 'promotion.archived',
      entityType: 'promotion',
      description: `Archived promotion: ${promotion.title}`,
      metadata: { 
        promotionId: promotion._id,
        promotionType: promotion.type,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    })
    
    res.json({ message: 'Promotion archived successfully', promotion })
  } catch (error) {
    console.error('Error archiving promotion:', error)
    res.status(500).json({ message: 'Error archiving promotion' })
  }
})

// Unarchive promotion (admin only)
router.post('/:id/unarchive', auth, admin, async (req, res) => {
  try {
    const promotion = await Promotion.findById(req.params.id)
    
    if (!promotion) {
      return res.status(404).json({ message: 'Promotion not found' })
    }
    
    promotion.isArchived = false
    promotion.archivedAt = null
    promotion.archivedBy = null
    await promotion.save()
    
    await logActivity({
      userId: req.user.id,
      action: 'promotion.unarchived',
      entityType: 'promotion',
      description: `Unarchived promotion: ${promotion.title}`,
      metadata: { 
        promotionId: promotion._id,
        promotionType: promotion.type,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    })
    
    res.json({ message: 'Promotion unarchived successfully', promotion })
  } catch (error) {
    console.error('Error unarchiving promotion:', error)
    res.status(500).json({ message: 'Error unarchiving promotion' })
  }
})

// Sync all promotions to discounts (migration endpoint)
router.post('/sync-discounts', auth, admin, async (req, res) => {
  try {
    const result = await syncAllPromotionDiscounts()
    res.json({
      success: true,
      message: `Synced ${result.synced} discounts from promotions`,
      ...result,
    })
  } catch (error) {
    console.error('Error syncing discounts:', error)
    res.status(500).json({ message: 'Error syncing discounts', error: error.message })
  }
})

module.exports = router

