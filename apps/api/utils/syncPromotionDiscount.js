const Discount = require('../models/Discount')

/**
 * Syncs a Discount document from a Promotion
 * When a promotion has a discountCode, automatically create/update the corresponding Discount
 */
async function syncPromotionDiscount(promotion, createdBy = null) {
  if (!promotion.discountCode || !promotion.discountCode.trim()) {
    return null // No discount code, nothing to sync
  }

  const code = promotion.discountCode.toUpperCase().trim()
  
  try {
    // Use discount fields from promotion if provided, otherwise auto-extract
    let discountValue = promotion.discountValue ? parseFloat(promotion.discountValue) : null
    let discountType = promotion.discountType || 'percentage'
    
    // If no discount value provided, try to extract from code or description
    if (!discountValue || discountValue === 0) {
      discountValue = 50 // Default to 50% for flash sales
      
      // Try to extract number from code
      const codeMatch = code.match(/\d+/)
      if (codeMatch) {
        discountValue = parseInt(codeMatch[0])
      }
      
      // Try to extract from description (e.g., "50% off", "30% discount")
      if (promotion.description) {
        const descMatch = promotion.description.match(/(\d+)%/)
        if (descMatch) {
          discountValue = parseInt(descMatch[1])
        }
      }
    }

    // Check if discount already exists
    let discount = await Discount.findOne({ code })
    
    const discountData = {
      name: promotion.title || (discount?.name || `Discount: ${code}`),
      description: promotion.description || discount?.description || `Discount code ${code}`,
      type: discountType,
      value: discountValue,
      startDate: promotion.startDate,
      endDate: promotion.endDate,
      status: promotion.status === 'active' ? 'active' : 'inactive',
      isFlashSale: promotion.type === 'flash_sale',
      priority: promotion.priority || discount?.priority || 0,
      applicableTo: 'all',
      minPurchase: promotion.minPurchase ? parseFloat(promotion.minPurchase) : (discount?.minPurchase || 0),
      maxDiscount: promotion.maxDiscount ? parseFloat(promotion.maxDiscount) : (discount?.maxDiscount || null),
      usageLimit: promotion.usageLimit ? parseInt(promotion.usageLimit) : (discount?.usageLimit || null),
    }
    
    if (discount) {
      // Update existing discount with provided values
      Object.keys(discountData).forEach(key => {
        if (discountData[key] !== undefined && discountData[key] !== null) {
          discount[key] = discountData[key]
        }
      })
      
      await discount.save()
      console.log(`[Sync Discount] Updated discount: ${code} (${discountValue}${discountType === 'percentage' ? '%' : ' Rs.'})`)
    } else {
      // Create new discount
      discount = new Discount({
        code,
        ...discountData,
        createdBy: createdBy || promotion.createdBy,
      })
      
      await discount.save()
      console.log(`[Sync Discount] Created discount: ${code} (${discountValue}${discountType === 'percentage' ? '%' : ' Rs.'})`)
    }
    
    return discount
  } catch (error) {
    console.error(`[Sync Discount] Error syncing discount ${code}:`, error)
    // Don't throw - allow promotion to be saved even if discount sync fails
    return null
  }
}

/**
 * Sync all existing promotions to discounts
 */
async function syncAllPromotionDiscounts() {
  const Promotion = require('../models/Promotion')
  
  try {
    const promotions = await Promotion.find({ discountCode: { $exists: true, $ne: null, $ne: '' } })
    let synced = 0
    let errors = 0
    
    for (const promotion of promotions) {
      try {
        const discount = await syncPromotionDiscount(promotion)
        if (discount) {
          synced++
        }
      } catch (error) {
        console.error(`[Sync All] Error syncing promotion ${promotion._id}:`, error)
        errors++
      }
    }
    
    return { synced, errors, total: promotions.length }
  } catch (error) {
    console.error('[Sync All] Error:', error)
    throw error
  }
}

module.exports = {
  syncPromotionDiscount,
  syncAllPromotionDiscounts,
}

