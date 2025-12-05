'use client'

import { useEffect, useState, useRef, useMemo, useCallback } from 'react'
import { api } from '@clothing-shop/utils'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { X, ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react'
import { getCachedPromotions } from '@/lib/promotionCache'
import { analytics } from '@/lib/analytics'

interface Promotion {
  _id: string
  title: string
  description?: string
  image?: string
  discountCode?: string
  discountValue?: number
  discountType?: string
  link?: string
  displayOn?: string | string[]
  startDate?: string | Date
  endDate?: string | Date
}

export default function PromotionalBanners() {
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [dismissed, setDismissed] = useState<string[]>([])
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const hasFetched = useRef(false)
  const autoPlayIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Memoize visible promotions to prevent unnecessary recalculations
  const visiblePromotions = useMemo(() => 
    promotions.filter(p => !dismissed.includes(p._id)),
    [promotions, dismissed]
  )

  useEffect(() => {
    if (hasFetched.current) return
    hasFetched.current = true
    
    fetchPromotions()
  }, [])

  // Auto-play functionality - optimized with useMemo
  useEffect(() => {
    if (visiblePromotions.length > 1 && isAutoPlaying) {
      autoPlayIntervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % visiblePromotions.length)
      }, 6000) // Increased to 6 seconds for less distraction
    }

    return () => {
      if (autoPlayIntervalRef.current) {
        clearInterval(autoPlayIntervalRef.current)
      }
    }
  }, [visiblePromotions.length, isAutoPlaying])

  const fetchPromotions = useCallback(async () => {
    setIsLoading(true)
    const url = '/promotions/active?type=banner&displayOn=homepage'
    
    try {
      const data = await getCachedPromotions(url, async () => {
        const response = await api.get(url)
        return response.data.promotions || []
      })
      setPromotions(data || [])
    } catch (error) {
      console.error('Error fetching promotions:', error)
      // Fallback: try without displayOn filter
      try {
        const fallbackUrl = '/promotions/active?type=banner'
        const fallbackData = await getCachedPromotions(fallbackUrl, async () => {
          const fallbackResponse = await api.get(fallbackUrl)
          const allPromotions = fallbackResponse.data.promotions || []
          // Filter client-side for homepage or all
          return allPromotions.filter((p: Promotion) => 
            !p.displayOn || 
            (Array.isArray(p.displayOn) && (p.displayOn.includes('homepage') || p.displayOn.includes('all'))) ||
            (typeof p.displayOn === 'string' && (p.displayOn === 'homepage' || p.displayOn === 'all'))
          )
        })
        setPromotions(fallbackData || [])
      } catch (fallbackError) {
        console.error('Error fetching promotions (fallback):', fallbackError)
        setPromotions([])
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleDismiss = useCallback((id: string) => {
    setDismissed(prev => [...prev, id])
    // Reset to first banner if current one is dismissed
    const remaining = visiblePromotions.filter(p => p._id !== id)
    if (remaining.length > 0 && currentIndex >= remaining.length) {
      setCurrentIndex(0)
    }
  }, [visiblePromotions, currentIndex])

  const handleNext = useCallback(() => {
    setIsAutoPlaying(false) // Pause auto-play when user manually navigates
    setCurrentIndex((prev) => (prev + 1) % visiblePromotions.length)
  }, [visiblePromotions.length])

  const handlePrev = useCallback(() => {
    setIsAutoPlaying(false) // Pause auto-play when user manually navigates
    setCurrentIndex((prev) => (prev - 1 + visiblePromotions.length) % visiblePromotions.length)
  }, [visiblePromotions.length])

  const goToSlide = useCallback((index: number) => {
    setIsAutoPlaying(false) // Pause auto-play when user manually navigates
    setCurrentIndex(index)
  }, [])

  // Memoize current promotion
  const currentPromotion = useMemo(() => 
    visiblePromotions[currentIndex],
    [visiblePromotions, currentIndex]
  )

  // Don't render if loading or no promotions
  if (isLoading) return null
  if (visiblePromotions.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="relative bg-gradient-to-r from-primary-600 to-primary-700 text-white overflow-hidden shadow-sm"
      role="banner"
      aria-label="Promotional banner"
    >
      {/* Simplified static background - removed heavy animations for better performance */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary-600/95 to-primary-700/95" />

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Navigation and Content */}
          <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
            {visiblePromotions.length > 1 && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handlePrev}
                className="p-2 hover:bg-white/20 rounded-xl transition-all backdrop-blur-sm bg-white/10 flex-shrink-0"
                aria-label="Previous banner"
              >
                <ChevronLeft size={20} />
              </motion.button>
            )}
            
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPromotion._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex-1 min-w-0"
              >
                <Link
                  href={currentPromotion.link || '#'}
                  className="flex items-center justify-center gap-2 sm:gap-3 group w-full focus:outline-none focus:ring-2 focus:ring-white/50 rounded-lg"
                  onClick={(e) => {
                    // Handle discount code if available (works behind the scenes)
                    if (currentPromotion.discountCode) {
                      // Store discount code in sessionStorage for checkout auto-apply
                      sessionStorage.setItem('flash_sale_discount', currentPromotion.discountCode)
                      sessionStorage.setItem('flash_sale_id', currentPromotion._id)
                      
                      // Show toast notification
                      toast.success(
                        `Discount code saved! It will be automatically applied at checkout.`,
                        {
                          duration: 3000,
                          position: 'top-center',
                        }
                      )
                      
                      // Track analytics
                      analytics.discountCodeApplied(currentPromotion.discountCode, 0)
                    }
                    
                    // Track promotion click (non-blocking)
                    api.post(`/promotions/${currentPromotion._id}/click`).catch(() => {})
                    analytics.bannerClicked(currentPromotion._id)
                  }}
                >
                  <div className="flex items-center justify-center gap-2 sm:gap-3 flex-1 text-center">
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-300 flex-shrink-0" aria-hidden="true" />
                    <div className="text-sm sm:text-base font-semibold text-white leading-tight text-center">
                      {(() => {
                        // Clean, clear messaging - customer-friendly
                        if (currentPromotion.discountValue && currentPromotion.discountCode) {
                          const discountText = currentPromotion.discountType === 'percentage' 
                            ? `${currentPromotion.discountValue}% OFF`
                            : currentPromotion.discountType === 'fixed'
                            ? `Rs. ${currentPromotion.discountValue} OFF`
                            : currentPromotion.discountType === 'free_shipping'
                            ? 'Free Shipping'
                            : `${currentPromotion.discountValue} OFF`
                          
                          return (
                            <span className="flex items-center justify-center gap-2 flex-wrap">
                              <span>{discountText}</span>
                              {currentPromotion.title && (
                                <span className="text-white/90">- {currentPromotion.title}</span>
                              )}
                            </span>
                          )
                        }
                        // Fallback message - clear and simple
                        return currentPromotion.title || currentPromotion.description || 'Special Offer Available'
                      })()}
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-200 flex-shrink-0 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                </Link>
              </motion.div>
            </AnimatePresence>

            {visiblePromotions.length > 1 && (
              <button
                onClick={handleNext}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-white/50"
                aria-label="Next banner"
              >
                <ChevronRight size={18} />
              </button>
            )}
          </div>

          {/* Dismiss Button - Easy to find and use */}
          <button
            onClick={() => handleDismiss(currentPromotion._id)}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-white/50"
            aria-label="Dismiss banner"
          >
            <X size={18} />
          </button>
        </div>

        {/* Indicators - Simplified for better performance */}
        {visiblePromotions.length > 1 && (
          <div className="flex justify-center items-center gap-2 mt-3">
            {visiblePromotions.map((promo, index) => (
              <button
                key={promo._id}
                onClick={() => goToSlide(index)}
                className="relative focus:outline-none focus:ring-2 focus:ring-white/50 rounded-full"
                aria-label={`Go to banner ${index + 1}`}
              >
                <div
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    index === currentIndex
                      ? 'bg-white w-6'
                      : 'bg-white/40 w-1.5 hover:bg-white/60'
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}

