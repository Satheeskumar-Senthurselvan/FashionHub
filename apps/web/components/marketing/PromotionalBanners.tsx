'use client'

import { useEffect, useState, useRef } from 'react'
import { api } from '@clothing-shop/utils'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { X, ChevronLeft, ChevronRight, Sparkles, Tag, ArrowRight } from 'lucide-react'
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
  const hasFetched = useRef(false)
  const autoPlayIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (hasFetched.current) return
    hasFetched.current = true
    
    fetchPromotions()
  }, [])

  // Auto-play functionality
  useEffect(() => {
    const visiblePromotions = promotions.filter(p => !dismissed.includes(p._id))
    
    if (visiblePromotions.length > 1 && isAutoPlaying) {
      autoPlayIntervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % visiblePromotions.length)
      }, 5000) // Change banner every 5 seconds
    }

    return () => {
      if (autoPlayIntervalRef.current) {
        clearInterval(autoPlayIntervalRef.current)
      }
    }
  }, [promotions, dismissed, isAutoPlaying])

  const fetchPromotions = async () => {
    const url = '/promotions/active?type=banner&displayOn=homepage'
    
    try {
      const data = await getCachedPromotions(url, async () => {
        const response = await api.get(url)
        return response.data.promotions || []
      })
      setPromotions(data)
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
        setPromotions(fallbackData)
      } catch (fallbackError) {
        console.error('Error fetching promotions (fallback):', fallbackError)
      }
    }
  }

  const handleDismiss = (id: string) => {
    setDismissed([...dismissed, id])
    // Reset to first banner if current one is dismissed
    const visiblePromotions = promotions.filter(p => !dismissed.includes(p._id) && p._id !== id)
    if (visiblePromotions.length > 0 && currentIndex >= visiblePromotions.length) {
      setCurrentIndex(0)
    }
  }

  const handleNext = () => {
    setIsAutoPlaying(false) // Pause auto-play when user manually navigates
    const visiblePromotions = promotions.filter(p => !dismissed.includes(p._id))
    setCurrentIndex((prev) => (prev + 1) % visiblePromotions.length)
  }

  const handlePrev = () => {
    setIsAutoPlaying(false) // Pause auto-play when user manually navigates
    const visiblePromotions = promotions.filter(p => !dismissed.includes(p._id))
    setCurrentIndex((prev) => (prev - 1 + visiblePromotions.length) % visiblePromotions.length)
  }

  const goToSlide = (index: number) => {
    setIsAutoPlaying(false) // Pause auto-play when user manually navigates
    setCurrentIndex(index)
  }

  const visiblePromotions = promotions.filter(p => !dismissed.includes(p._id))

  if (visiblePromotions.length === 0) return null

  const currentPromotion = visiblePromotions[currentIndex]

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-purple-600 text-white overflow-hidden shadow-lg"
    >
      {/* Animated background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
      <motion.div
        animate={{
          backgroundPosition: ['0% 0%', '100% 100%'],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          repeatType: 'reverse',
        }}
        className="absolute inset-0 bg-[linear-gradient(45deg,transparent_30%,rgba(255,255,255,0.05)_50%,transparent_70%)] bg-[length:200%_200%]"
      />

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
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="flex-1 min-w-0"
              >
                <Link
                  href={currentPromotion.link || '#'}
                  className="flex items-center justify-center gap-3 sm:gap-4 group w-full"
                  onClick={(e) => {
                    // Handle discount code if available (works behind the scenes)
                    if (currentPromotion.discountCode) {
                      // Store discount code in sessionStorage for checkout auto-apply
                      sessionStorage.setItem('flash_sale_discount', currentPromotion.discountCode)
                      sessionStorage.setItem('flash_sale_id', currentPromotion._id)
                      
                      // Show toast notification
                      toast.success(
                        `🎉 Discount saved! It will be automatically applied at checkout.`,
                        {
                          duration: 4000,
                          icon: '🎉',
                          style: {
                            borderRadius: '10px',
                            background: '#333',
                            color: '#fff',
                            padding: '16px',
                          },
                          position: 'top-center',
                        }
                      )
                      
                      // Track analytics
                      analytics.discountCodeApplied(currentPromotion.discountCode, 0)
                    }
                    
                    // Track promotion click
                    api.post(`/promotions/${currentPromotion._id}/click`).catch(() => {})
                    analytics.bannerClicked(currentPromotion._id)
                  }}
                >
                  <div className="flex items-center justify-center gap-2 sm:gap-3 flex-1 text-center">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                    >
                      <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-300 flex-shrink-0" />
                    </motion.div>
                    <div className="text-sm sm:text-base md:text-lg font-bold text-white group-hover:text-yellow-200 transition-colors leading-tight text-center">
                      {(() => {
                        // Format message based on discount value with compelling, conversion-focused marketing copy
                        if (currentPromotion.discountValue && currentPromotion.discountCode) {
                          const discountText = currentPromotion.discountType === 'percentage' 
                            ? `${currentPromotion.discountValue}%`
                            : currentPromotion.discountType === 'fixed'
                            ? `Rs. ${currentPromotion.discountValue}`
                            : currentPromotion.discountType === 'free_shipping'
                            ? 'Free Shipping'
                            : currentPromotion.discountValue.toString()
                          
                          // High-converting marketing message with urgency, exclusivity, and clear CTA
                          return (
                            <span className="flex items-center justify-center gap-2 flex-wrap">
                              <span className="text-yellow-300">🎉 Limited Time Offer!</span>
                              <span>Get <span className="text-yellow-300 font-extrabold">{discountText} OFF</span> -</span>
                              <span className="underline decoration-2 decoration-yellow-300">Click Here & Save Now!</span>
                              <span className="text-yellow-300">⚡</span>
                            </span>
                          )
                        }
                        // Fallback message
                        return currentPromotion.description || currentPromotion.title || '🎯 Shop Now & Save Big!'
                      })()}
                    </div>
                  </div>

                  <motion.div
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="flex items-center text-yellow-200 flex-shrink-0"
                  >
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </motion.div>
                </Link>
              </motion.div>
            </AnimatePresence>

            {visiblePromotions.length > 1 && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleNext}
                className="p-2 hover:bg-white/20 rounded-xl transition-all backdrop-blur-sm bg-white/10 flex-shrink-0"
                aria-label="Next banner"
              >
                <ChevronRight size={20} />
              </motion.button>
            )}
          </div>

          {/* Dismiss Button */}
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleDismiss(currentPromotion._id)}
            className="p-2 hover:bg-white/20 rounded-xl transition-all backdrop-blur-sm bg-white/10 flex-shrink-0"
            aria-label="Dismiss banner"
          >
            <X size={20} />
          </motion.button>
        </div>

        {/* Indicators */}
        {visiblePromotions.length > 1 && (
          <div className="flex justify-center items-center gap-2 mt-4">
            {visiblePromotions.map((promo, index) => (
              <motion.button
                key={promo._id}
                onClick={() => goToSlide(index)}
                className="relative"
                aria-label={`Go to banner ${index + 1}`}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
              >
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === currentIndex
                      ? 'bg-white w-8 shadow-lg shadow-white/50'
                      : 'bg-white/40 w-2 hover:bg-white/60'
                  }`}
                />
                {index === currentIndex && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute inset-0 bg-white rounded-full"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Shine effect on hover */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />
    </motion.div>
  )
}

