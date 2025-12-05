'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { X, Tag, Sparkles, ArrowRight, Clock } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { api } from '@clothing-shop/utils'
import { analytics } from '@/lib/analytics'
import { getCachedPromotions } from '@/lib/promotionCache'

interface PopupSettings {
  triggerType: 'exit_intent' | 'delayed' | 'scroll' | 'immediate' | 'first_visit'
  delay: number
  scrollPercentage: number
  frequencyDays: number
  maxViewsPerUser: number
  autoCloseDelay: number
  deviceType: 'all' | 'mobile' | 'desktop'
  pages: string[]
  daysSinceLastVisit: number | null
}

interface PopupPromotion {
  _id: string
  title: string
  description?: string
  discountCode?: string
  image?: string
  link?: string
  popupSettings?: PopupSettings
  targetAudience?: string
  startDate: string
  endDate: string
  status: string
  priority?: number
}

// Storage keys
const STORAGE_PREFIX = 'popup_promo_'
const LAST_VISIT_KEY = 'last_visit_date'

// Utility functions for localStorage tracking
const getStorageKey = (promotionId: string) => `${STORAGE_PREFIX}${promotionId}`
const getViewHistory = (promotionId: string): Array<{ date: number; views: number }> => {
  try {
    const stored = localStorage.getItem(getStorageKey(promotionId))
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

const saveViewHistory = (promotionId: string, history: Array<{ date: number; views: number }>) => {
  try {
    localStorage.setItem(getStorageKey(promotionId), JSON.stringify(history))
  } catch (error) {
    console.error('Error saving view history:', error)
  }
}

const canShowPopup = (promotion: PopupPromotion, settings: PopupSettings): boolean => {
  const now = Date.now()
  const history = getViewHistory(promotion._id)
  const currentDate = Math.floor(now / (1000 * 60 * 60 * 24)) // Days since epoch

  // Check frequency capping
  const recentHistory = history.filter(
    (entry) => currentDate - entry.date <= settings.frequencyDays
  )
  const totalViews = recentHistory.reduce((sum, entry) => sum + entry.views, 0)

  if (totalViews >= settings.maxViewsPerUser) {
    return false
  }

  // Check target audience
  if (promotion.targetAudience) {
    if (promotion.targetAudience === 'new_users') {
      const lastVisit = localStorage.getItem(LAST_VISIT_KEY)
      if (lastVisit) return false // Not a new user
    } else if (promotion.targetAudience === 'returning_users') {
      const lastVisit = localStorage.getItem(LAST_VISIT_KEY)
      if (!lastVisit) return false // New user
      if (settings.daysSinceLastVisit !== null) {
        const daysSince = (now - parseInt(lastVisit)) / (1000 * 60 * 60 * 24)
        if (daysSince < settings.daysSinceLastVisit) return false
      }
    }
  }

  // Check device type
  if (settings.deviceType !== 'all') {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
    if (settings.deviceType === 'mobile' && !isMobile) return false
    if (settings.deviceType === 'desktop' && isMobile) return false
  }

  return true
}

const recordView = (promotionId: string) => {
  const now = Date.now()
  const currentDate = Math.floor(now / (1000 * 60 * 60 * 24))
  const history = getViewHistory(promotionId)
  
  const todayEntry = history.find((entry) => entry.date === currentDate)
  if (todayEntry) {
    todayEntry.views += 1
  } else {
    history.push({ date: currentDate, views: 1 })
  }
  
  // Keep only recent history (last 30 days)
  const recentHistory = history.filter((entry) => currentDate - entry.date <= 30)
  saveViewHistory(promotionId, recentHistory)
  
  // Update last visit
  localStorage.setItem(LAST_VISIT_KEY, now.toString())
}

export default function PopupPromotion() {
  const pathname = usePathname()
  const [isVisible, setIsVisible] = useState(false)
  const [promotion, setPromotion] = useState<PopupPromotion | null>(null)
  const hasCheckedRef = useRef(false)
  const triggerHandlersRef = useRef<Array<() => void>>([])
  const autoCloseTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Get current page type
  const getCurrentPageType = (): string => {
    if (pathname === '/') return 'homepage'
    if (pathname.startsWith('/products')) {
      return pathname.includes('/') && pathname.split('/').length > 2 ? 'product_detail' : 'products'
    }
    if (pathname === '/cart') return 'cart'
    if (pathname === '/checkout') return 'checkout'
    return 'all'
  }

  // Fetch active popup promotions
  useEffect(() => {
    if (hasCheckedRef.current) return
    hasCheckedRef.current = true

    const fetchPopupPromotion = async () => {
      try {
        const url = '/promotions/active?type=popup'
        const promotions = await getCachedPromotions(url, async () => {
          const response = await api.get(url)
          return response.data?.promotions || []
        })

        if (!promotions || promotions.length === 0) return

        // Filter by current page
        const currentPage = getCurrentPageType()
        const applicablePromotions = promotions.filter((p: PopupPromotion) => {
          if (!p.popupSettings?.pages) return true
          return p.popupSettings.pages.includes('all') || p.popupSettings.pages.includes(currentPage)
        })

        if (applicablePromotions.length === 0) return

        // Select highest priority promotion (by promotion priority field, not popupSettings)
        const selectedPromotion = applicablePromotions.sort(
          (a: PopupPromotion, b: PopupPromotion) => 
            (b.priority || 0) - (a.priority || 0)
        )[0]

        // Check if we can show this popup
        const defaultSettings: PopupSettings = {
          triggerType: 'exit_intent',
          delay: 2000,
          scrollPercentage: 50,
          frequencyDays: 7,
          maxViewsPerUser: 3,
          autoCloseDelay: 0,
          deviceType: 'all',
          pages: ['all'],
          daysSinceLastVisit: null,
        }

        const settings = { ...defaultSettings, ...selectedPromotion.popupSettings }
        
        if (!canShowPopup(selectedPromotion, settings)) {
          return
        }

        setPromotion(selectedPromotion)
        setupTriggers(selectedPromotion, settings)
      } catch (error) {
        console.error('Error fetching popup promotion:', error)
      }
    }

    fetchPopupPromotion()
  }, [pathname])

  // Setup triggers based on popup settings
  const setupTriggers = useCallback((promo: PopupPromotion, settings: PopupSettings) => {
    // Clean up existing handlers
    triggerHandlersRef.current.forEach(cleanup => cleanup())
    triggerHandlersRef.current = []

    const showPopup = () => {
      if (isVisible) return
      setIsVisible(true)
      recordView(promo._id)
      
      // Track analytics
      analytics.exitIntentShown()
      api.post(`/promotions/${promo._id}/view`).catch(() => {})
      
      // Auto-close timer
      if (settings.autoCloseDelay > 0) {
        autoCloseTimerRef.current = setTimeout(() => {
          setIsVisible(false)
        }, settings.autoCloseDelay)
      }
    }

    switch (settings.triggerType) {
      case 'immediate':
        // Minimum 5 seconds delay to avoid deceptive immediate popups
        // This prevents Google from flagging as deceptive content
        const immediateTimer = setTimeout(showPopup, Math.max(settings.delay || 5000, 5000))
        triggerHandlersRef.current.push(() => clearTimeout(immediateTimer))
        break

      case 'delayed':
        // Ensure minimum delay of 3 seconds to avoid deceptive behavior
        const delayTimer = setTimeout(showPopup, Math.max(settings.delay || 3000, 3000))
        triggerHandlersRef.current.push(() => clearTimeout(delayTimer))
        break

      case 'exit_intent':
        // Only trigger exit intent after user has been on page for at least 10 seconds
        // This prevents deceptive exit-intent popups on quick visits
        const pageLoadTime = Date.now()
        const handleMouseLeave = (e: MouseEvent) => {
          // Require minimum 10 seconds on page before exit intent triggers
          if (e.clientY <= 0 && Date.now() - pageLoadTime >= 10000) {
            showPopup()
            document.removeEventListener('mouseleave', handleMouseLeave)
          }
        }
        // Only add listener after 10 seconds
        setTimeout(() => {
          document.addEventListener('mouseleave', handleMouseLeave)
          triggerHandlersRef.current.push(() => {
            document.removeEventListener('mouseleave', handleMouseLeave)
          })
        }, 10000)
        break

      case 'scroll':
        let scrollTriggered = false
        const handleScroll = () => {
          if (scrollTriggered) return
          const scrollTop = window.scrollY || document.documentElement.scrollTop
          const scrollHeight = document.documentElement.scrollHeight
          const clientHeight = document.documentElement.clientHeight
          const scrollPercent = (scrollTop / (scrollHeight - clientHeight)) * 100
          if (scrollPercent >= settings.scrollPercentage) {
            scrollTriggered = true
            showPopup()
            window.removeEventListener('scroll', handleScroll)
          }
        }
        window.addEventListener('scroll', handleScroll, { passive: true })
        triggerHandlersRef.current.push(() => {
          window.removeEventListener('scroll', handleScroll)
        })
        break

      case 'first_visit':
        // Require minimum 5 seconds on page even for first visit
        const lastVisit = localStorage.getItem(LAST_VISIT_KEY)
        if (!lastVisit) {
          const firstVisitTimer = setTimeout(showPopup, Math.max(settings.delay || 5000, 5000))
          triggerHandlersRef.current.push(() => clearTimeout(firstVisitTimer))
        }
        break
    }
  }, [isVisible])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      triggerHandlersRef.current.forEach(cleanup => cleanup())
      if (autoCloseTimerRef.current) {
        clearTimeout(autoCloseTimerRef.current)
      }
    }
  }, [])

  if (!promotion || !isVisible) return null

  const handleClose = () => {
    setIsVisible(false)
    if (autoCloseTimerRef.current) {
      clearTimeout(autoCloseTimerRef.current)
      autoCloseTimerRef.current = null
    }
  }

  const handleClaimDiscount = async () => {
    try {
      analytics.exitIntentClicked('claim_discount')
      
      // Store discount code in sessionStorage for checkout auto-apply
      if (promotion.discountCode) {
        sessionStorage.setItem('flash_sale_discount', promotion.discountCode)
        sessionStorage.setItem('flash_sale_id', promotion._id)
        
        // Show toast notification
        toast.success(
          `🎉 Discount code "${promotion.discountCode}" saved! It will be automatically applied at checkout.`,
          {
            duration: 5000,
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
        
        analytics.discountCodeApplied(promotion.discountCode, 0)
      } else {
        // If no discount code, just show a general success message
        toast.success(
          'Redirecting to products...',
          {
            duration: 2000,
            style: {
              borderRadius: '10px',
              background: '#333',
              color: '#fff',
            },
          }
        )
      }
      
      // Track promotion click (don't await to avoid blocking)
      api.post(`/promotions/${promotion._id}/click`).catch(() => {})
      
      // Close popup after a short delay to let user see the toast
      setTimeout(() => {
        handleClose()
      }, 100)
    } catch (error) {
      console.error('Error claiming discount:', error)
      toast.error('Something went wrong. Please try again.')
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9998] flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="popup-title"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={handleClose}
          aria-hidden="true"
        />

        {/* Popup */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="relative bg-gradient-to-r from-primary-600 to-purple-600 p-6 text-white">
            <div className="absolute inset-0 bg-black/10" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center flex-shrink-0">
                  <Tag className="w-6 h-6" />
                </div>
                <div>
                  <h3 id="popup-title" className="text-xl md:text-2xl font-bold">
                    {promotion.title || 'Special Offer'}
                  </h3>
                  <p className="text-xs md:text-sm text-white/80">
                    {promotion.description || 'Check out our latest promotion'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-white/20 rounded-full transition-colors flex-shrink-0"
                aria-label="Close popup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 text-center">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-primary-100 to-purple-100 dark:from-primary-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-primary-600 dark:text-primary-400" />
            </div>
            
            <h4 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {promotion.title}
            </h4>
            
            {promotion.description && (
              <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mb-4">
                {promotion.description}
              </p>
            )}
            
            {promotion.discountCode && (
              <div className="mb-6 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl border-2 border-primary-200 dark:border-primary-800">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Use code:</p>
                <p className="text-2xl font-bold font-mono text-primary-600 dark:text-primary-400">
                  {promotion.discountCode}
                </p>
              </div>
            )}

            {promotion.image && (
              <div className="relative w-full h-48 mb-6 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                <img 
                  src={promotion.image} 
                  alt={promotion.title} 
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                />
              </div>
            )}

            <div className="space-y-3">
              <Link
                href={promotion.link || `/products${promotion.discountCode ? `?discount=${promotion.discountCode}` : ''}`}
                onClick={handleClaimDiscount}
                className="block w-full px-6 py-4 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                Claim My Discount
                <ArrowRight className="w-5 h-5" />
              </Link>
              
              <button
                onClick={handleClose}
                className="w-full text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                aria-label="Close popup and continue browsing"
              >
                Continue browsing
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

