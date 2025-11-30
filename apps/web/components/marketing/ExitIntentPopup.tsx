'use client'

import { useState, useEffect, useRef } from 'react'
import { X, Tag, Sparkles, ArrowRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { api } from '@clothing-shop/utils'
import { getABTestVariant, getDiscountMessage, trackDiscountApplication, analytics, trackABTestConversion } from '@/lib/analytics'
import { getCachedPromotions } from '@/lib/promotionCache'

export default function ExitIntentPopup() {
  const [isVisible, setIsVisible] = useState(false)
  const [hasShown, setHasShown] = useState(false)
  const [variant, setVariant] = useState<'A' | 'B'>('A')
  const [discountInfo, setDiscountInfo] = useState({ title: '10% OFF', description: '', code: 'WELCOME10', discount: 10 })
  const [popupPromotion, setPopupPromotion] = useState<any>(null)
  const hasFetched = useRef(false)

  useEffect(() => {
    if (hasFetched.current) return
    hasFetched.current = true
    
    // Fetch popup promotions from API
    const fetchPopupPromotion = async () => {
      const url = '/promotions/active?type=popup'
      
      try {
        const promotions = await getCachedPromotions(url, async () => {
          try {
            const response = await api.get(url)
            console.log('Popup API Response:', response.data)
            return response.data?.promotions || []
          } catch (error) {
            console.error('Error fetching popup promotions:', error)
            return []
          }
        })
        
        console.log('Popup promotions fetched:', promotions?.length, promotions)
        
        if (promotions && promotions.length > 0) {
          // Use the first active popup promotion
          const promotion = promotions[0]
          console.log('Setting popup promotion:', promotion)
          setPopupPromotion(promotion)
          setDiscountInfo({
            title: promotion.title || 'Special Offer',
            description: promotion.description || '',
            code: promotion.discountCode || 'WELCOME10',
            discount: promotion.percentage || promotion.discountValue || 10,
          })
        } else {
          // Fallback to A/B test if no promotion found
          const testVariant = getABTestVariant('exit_intent_discount')
          setVariant(testVariant)
          setDiscountInfo(getDiscountMessage(testVariant))
        }
      } catch (error) {
        console.error('Error fetching popup promotion:', error)
        // Fallback to A/B test
        const testVariant = getABTestVariant('exit_intent_discount')
        setVariant(testVariant)
        setDiscountInfo(getDiscountMessage(testVariant))
      }
    }
    fetchPopupPromotion()
  }, [])

  useEffect(() => {
    // Check if popup has been shown in this session
    const shown = sessionStorage.getItem('exitIntentShown')
    if (shown) {
      console.log('Popup already shown in sessionStorage, setting hasShown to true')
      setHasShown(true)
      return
    }

    console.log('Setting up exit intent listener', { hasShown, popupPromotion: !!popupPromotion })

    const handleMouseLeave = (e: MouseEvent) => {
      // Exit intent: mouse leaves the top of the viewport
      if (e.clientY <= 0 && !hasShown) {
        console.log('Exit intent detected, showing popup', { popupPromotion, discountInfo })
        setIsVisible(true)
        setHasShown(true)
        sessionStorage.setItem('exitIntentShown', 'true')
        analytics.exitIntentShown()
        if (variant) {
          trackABTestConversion('exit_intent_discount', variant, 'shown')
        }
        // Track popup view if promotion exists
        if (popupPromotion?._id) {
          api.post(`/promotions/${popupPromotion._id}/view`).catch(() => {})
        }
      }
    }

    document.addEventListener('mouseleave', handleMouseLeave)
    return () => document.removeEventListener('mouseleave', handleMouseLeave)
  }, [hasShown, variant, popupPromotion, discountInfo])

  // Auto-show popup after 2 seconds for testing (remove in production)
  useEffect(() => {
    if (!popupPromotion) {
      console.log('No popup promotion, skipping auto-show')
      return
    }
    
    // For testing: Clear sessionStorage to allow popup to show again
    // Remove this in production
    const testMode = true // Set to false in production
    if (testMode) {
      sessionStorage.removeItem('exitIntentShown')
      console.log('Test mode: Cleared sessionStorage to allow popup to show')
    }
    
    // Check sessionStorage
    const shown = sessionStorage.getItem('exitIntentShown')
    if (shown && !testMode) {
      console.log('Popup shown in this session (sessionStorage), skipping auto-show')
      setHasShown(true)
      return
    }
    
    if (hasShown && !testMode) {
      console.log('Popup already shown (hasShown=true), skipping auto-show')
      return
    }

    console.log('Setting up auto-show timer for popup', { 
      popupPromotion: popupPromotion.title, 
      hasShown, 
      isVisible,
      testMode 
    })
    
    const autoShowTimer = setTimeout(() => {
      console.log('Auto-showing popup for testing (remove in production)', { 
        popupPromotion: popupPromotion.title,
        isVisibleBefore: isVisible 
      })
      setIsVisible(true)
      setHasShown(true)
      if (!testMode) {
        sessionStorage.setItem('exitIntentShown', 'true')
      }
      if (popupPromotion._id) {
        api.post(`/promotions/${popupPromotion._id}/view`).catch(() => {})
      }
    }, 2000)

    return () => {
      console.log('Cleaning up auto-show timer')
      clearTimeout(autoShowTimer)
    }
  }, [popupPromotion, hasShown])

  // Don't render anything if no popup promotion and no fallback discount
  if (!popupPromotion && !discountInfo) {
    console.log('No popup promotion or discount info, returning null')
    return null
  }
  
  // Only render the popup UI if isVisible is true (triggered by exit intent or auto-show)
  // Component stays mounted (useEffects still run) but returns null if not visible
  if (!isVisible) {
    console.log('Popup not visible yet', { isVisible, hasShown, popupPromotion: !!popupPromotion })
    return null
  }
  
  console.log('Rendering popup', { isVisible, hasShown, popupPromotion, discountInfo })

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={() => setIsVisible(false)}
        />

        {/* Popup */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
        >
          {/* Header */}
          <div className="relative bg-gradient-to-r from-primary-600 to-purple-600 p-6 text-white">
            <div className="absolute inset-0 bg-black/10" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                  <Tag className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">Wait! Don&apos;t Go Yet!</h3>
                  <p className="text-sm text-white/80">Special offer just for you</p>
                </div>
              </div>
              <button
                onClick={() => setIsVisible(false)}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-100 to-purple-100 dark:from-primary-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-10 h-10 text-primary-600 dark:text-primary-400" />
            </div>
            <h4 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {popupPromotion?.title || discountInfo.title}
            </h4>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {popupPromotion?.description || discountInfo.description} 
              {(popupPromotion?.discountCode || discountInfo.code) && (
                <span className="font-bold text-primary-600 dark:text-primary-400">
                  {' '}{popupPromotion?.discountCode || discountInfo.code}
                </span>
              )}
            </p>
            {popupPromotion?.image && (
              <div className="relative w-full h-48 mb-6 rounded-lg overflow-hidden">
                <img src={popupPromotion.image} alt={popupPromotion.title} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="space-y-3">
              <Link
                href={popupPromotion?.link || `/products?discount=${discountInfo.code}`}
                onClick={() => {
                  setIsVisible(false)
                  analytics.exitIntentClicked('claim_discount')
                  trackDiscountApplication(popupPromotion?.discountCode || discountInfo.code, discountInfo.discount)
                  // Track promotion click
                  if (popupPromotion?._id) {
                    api.post(`/promotions/${popupPromotion._id}/click`).catch(() => {})
                  }
                }}
                className="block w-full px-6 py-4 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                Claim My Discount
                <ArrowRight className="w-5 h-5" />
              </Link>
              <button
                onClick={() => setIsVisible(false)}
                className="w-full text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                No thanks, I&apos;ll pay full price
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

