'use client'

import { useEffect, useState, useRef } from 'react'
import { api } from '@clothing-shop/utils'
import { motion } from 'framer-motion'
import { Tag, Zap, TrendingUp, Award } from 'lucide-react'
import { getCachedPromotions } from '@/lib/promotionCache'

interface ProductBadgesProps {
  productId: string
  productPrice: number
  compareAtPrice?: number
  stock?: number
  productDiscount?: {
    percentage: number
    startDate?: Date | string
    endDate?: Date | string
    isActive: boolean
  }
}

export default function ProductBadges({ productId, productPrice, compareAtPrice, stock, productDiscount }: ProductBadgesProps) {
  const [badges, setBadges] = useState<any[]>([])
  const [discount, setDiscount] = useState<any>(null)
  const hasFetched = useRef(false)
  
  // Check if product discount is active
  const checkProductDiscountActive = () => {
    if (!productDiscount?.isActive || !productDiscount?.percentage || productDiscount.percentage <= 0) {
      return false
    }
    const now = new Date()
    const startDate = productDiscount.startDate ? new Date(productDiscount.startDate) : null
    const endDate = productDiscount.endDate ? new Date(productDiscount.endDate) : null
    if (startDate && now < startDate) return false
    if (endDate && now > endDate) return false
    return true
  }
  const isProductDiscountActive = checkProductDiscountActive()

  useEffect(() => {
    if (hasFetched.current) return
    hasFetched.current = true
    
    fetchBadges()
    fetchActiveDiscount()
  }, [productId])

  const fetchBadges = async () => {
    try {
      // Try with displayOn filter first
      const url = '/promotions/active?type=badge&displayOn=products'
      
      const allBadges = await getCachedPromotions(url, async () => {
        try {
          const response = await api.get(url)
          console.log('Badges API Response:', response.data)
          return response.data?.promotions || []
        } catch (e) {
          // Fallback: fetch all badges and filter client-side
          try {
            const fallbackResponse = await api.get('/promotions/active?type=badge')
            console.log('Badges Fallback Response:', fallbackResponse.data)
            return fallbackResponse.data?.promotions || []
          } catch (fallbackError) {
            console.error('Error fetching badges (fallback):', fallbackError)
            return []
          }
        }
      })
      
      console.log('All badges fetched:', allBadges.length, allBadges)
      
      // Filter for product page display (displayOn includes 'products' or 'all', or is empty/null)
      const filtered = allBadges.filter((b: any) => {
        // If no displayOn specified, show on all pages
        if (!b.displayOn || (Array.isArray(b.displayOn) && b.displayOn.length === 0)) {
          console.log('Badge included (no displayOn):', b.title)
          return true
        }
        // If displayOn is an array, check if it includes 'products' or 'all'
        if (Array.isArray(b.displayOn)) {
          const included = b.displayOn.includes('products') || b.displayOn.includes('all')
          console.log('Badge array check:', b.title, 'displayOn:', b.displayOn, 'included:', included)
          return included
        }
        // If displayOn is a string, check if it's 'products' or 'all'
        const included = b.displayOn === 'products' || b.displayOn === 'all'
        console.log('Badge string check:', b.title, 'displayOn:', b.displayOn, 'included:', included)
        return included
      })
      
      console.log('Filtered badges:', filtered.length, filtered)
      
      // If no badges after filtering but we have badges, show all as fallback
      // This ensures badges show even if displayOn is not set correctly
      if (filtered.length === 0 && allBadges.length > 0) {
        console.log('No badges passed displayOn filter, showing all badges as fallback')
        setBadges(allBadges)
      } else {
        setBadges(filtered)
      }
    } catch (error) {
      console.error('Error fetching badges:', error)
      setBadges([])
    }
  }

  const fetchActiveDiscount = async () => {
    try {
      const response = await api.get('/discounts/active')
      const discounts = response.data.discounts || []
      // Find applicable discount for this product
      const applicable = discounts.find((d: any) => 
        d.applicableTo === 'all' || 
        (d.productIds && d.productIds.includes(productId))
      )
      if (applicable) {
        const discountAmount = applicable.type === 'percentage'
          ? (productPrice * applicable.value) / 100
          : applicable.value
        setDiscount({ ...applicable, discountAmount })
      }
    } catch (error) {
      console.error('Error fetching discount:', error)
    }
  }

  const discountPercent = compareAtPrice && compareAtPrice > productPrice
    ? Math.round(((compareAtPrice - productPrice) / compareAtPrice) * 100)
    : null

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {/* Sale Badge */}
      {discountPercent && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="px-3 py-1 bg-red-500 text-white rounded-full text-xs font-bold flex items-center gap-1"
        >
          <Tag size={12} />
          {discountPercent}% OFF
        </motion.div>
      )}

      {/* Product Discount Badge - Hidden since it's shown on the product image */}
      {/* {isProductDiscountActive && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="px-3 py-1 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-full text-xs font-bold flex items-center gap-1"
        >
          <Zap size={12} />
          {productDiscount.percentage}% OFF
        </motion.div>
      )} */}

      {/* Active Discount Badge */}
      {discount && !isProductDiscountActive && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="px-3 py-1 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-full text-xs font-bold flex items-center gap-1"
        >
          <Zap size={12} />
          {discount.type === 'percentage' ? `${discount.value}% OFF` : `Rs. ${discount.value} OFF`}
        </motion.div>
      )}

      {/* Low Stock Badge */}
      {stock !== undefined && stock < 10 && stock > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="px-3 py-1 bg-orange-500 text-white rounded-full text-xs font-bold flex items-center gap-1"
        >
          <TrendingUp size={12} />
          Only {stock} left!
        </motion.div>
      )}

      {/* New Arrival Badge */}
      {badges.some(b => b.title.toLowerCase().includes('new')) && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-bold flex items-center gap-1"
        >
          <Award size={12} />
          NEW
        </motion.div>
      )}

      {/* Custom Promotional Badges */}
      {badges.map((badge) => (
        <motion.div
          key={badge._id}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="px-3 py-1 bg-primary-600 text-white rounded-full text-xs font-bold"
        >
          {badge.title}
        </motion.div>
      ))}
    </div>
  )
}

