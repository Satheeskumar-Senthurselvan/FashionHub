'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api, useCartStore } from '@clothing-shop/utils'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Clock, Tag, Zap, TrendingDown, Sparkles, CheckCircle2 } from 'lucide-react'
import { formatCurrency } from '@clothing-shop/utils'
import toast from 'react-hot-toast'
import { analytics, trackEvent } from '@/lib/analytics'

interface TimeRemaining {
  days: number
  hours: number
  minutes: number
  seconds: number
  status: 'starting' | 'ending'
}

interface FlashSale {
  _id: string
  title: string
  description?: string
  image?: string
  discountCode?: string
  startDate?: string | Date
  endDate: string | Date
  link?: string
}

export default function FlashSales() {
  const router = useRouter()
  const setDiscountCode = useCartStore((state) => state.setDiscountCode)
  const [flashSales, setFlashSales] = useState<FlashSale[]>([])
  const [loading, setLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    // Initial fetch
    fetchFlashSales()
    
    // Refresh flash sales every 30 seconds for real-time updates
    const refreshInterval = setInterval(() => {
      fetchFlashSales()
    }, 30000) // 30 seconds

    return () => clearInterval(refreshInterval)
  }, [])

  // Update timer every second for countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const fetchFlashSales = async () => {
    try {
      const url = '/promotions/active?type=flash_sale'
      // For real-time updates, use shorter cache (5 seconds) or bypass cache
      const cacheKey = `${url}_realtime`
      const cache = sessionStorage.getItem(cacheKey)
      const cacheData = cache ? JSON.parse(cache) : null
      const now = Date.now()
      
      // Use cache only if it's less than 5 seconds old (for real-time feel)
      if (cacheData && (now - cacheData.timestamp) < 5000) {
        setFlashSales(cacheData.data)
        if (loading) setLoading(false)
        return
      }
      
      const response = await api.get(url)
      const promotions = response.data.promotions || []
      
      // Filter out expired sales in real-time
      const activePromotions = promotions.filter((sale: FlashSale) => {
        const endDate = new Date(sale.endDate).getTime()
        return endDate > now
      })
      
      setFlashSales(activePromotions)
      
      // Cache for 5 seconds
      sessionStorage.setItem(cacheKey, JSON.stringify({
        data: activePromotions,
        timestamp: now
      }))
    } catch (error) {
      console.error('Error fetching flash sales:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTimeRemaining = (startDate: string | Date | undefined, endDate: string | Date): TimeRemaining | null => {
    const now = currentTime.getTime()
    const start = startDate ? new Date(startDate).getTime() : null
    const end = new Date(endDate).getTime()

    // If sale hasn't started yet
    if (start && now < start) {
      const diff = start - now
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)
      return { days, hours, minutes, seconds, status: 'starting' }
    }

    // If sale has ended
    if (now >= end) {
      return null
    }

    // Sale is active - show time until end
    const diff = end - now
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)
    return { days, hours, minutes, seconds, status: 'ending' }
  }

  const getSaleProgress = (startDate: string | Date | undefined, endDate: string | Date): number => {
    const now = currentTime.getTime()
    const start = startDate ? new Date(startDate).getTime() : now
    const end = new Date(endDate).getTime()
    
    if (now < start) return 0
    if (now >= end) return 100
    
    const total = end - start
    const elapsed = now - start
    return Math.min(100, Math.max(0, (elapsed / total) * 100))
  }

  // Loading skeleton
  if (loading) {
    return (
      <section className="h-[70vh] min-h-[600px] md:h-[80vh] lg:h-[85vh] max-h-[1000px] bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 dark:from-red-950/30 dark:via-orange-950/30 dark:to-yellow-950/30 relative overflow-hidden flex flex-col">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,0,0,0.1),transparent_50%)] dark:bg-[radial-gradient(circle_at_50%_50%,rgba(255,0,0,0.05),transparent_50%)]" />
        <div className="container mx-auto px-4 relative z-10 flex-1 flex flex-col py-4 md:py-6 justify-center">
          <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6 flex-shrink-0">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl md:rounded-2xl flex items-center justify-center animate-pulse">
              <Zap className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <div>
              <div className="h-5 md:h-6 w-32 md:w-40 bg-gray-200 dark:bg-gray-700 rounded-lg mb-1 animate-pulse" />
              <div className="h-3 w-48 md:w-56 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 lg:gap-6 flex-1 items-start">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl md:rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 overflow-hidden animate-pulse h-full flex flex-col">
                <div className="h-32 md:h-36 lg:h-40 bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
                <div className="p-3 md:p-4 space-y-2 md:space-y-3 flex-1 flex flex-col">
                  <div className="h-4 md:h-5 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-12 md:h-14 bg-gray-200 dark:bg-gray-700 rounded-lg flex-shrink-0" />
                  <div className="h-8 md:h-10 bg-gray-200 dark:bg-gray-700 rounded-lg mt-auto" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (flashSales.length === 0) return null

  return (
    <section className="h-[70vh] min-h-[600px] md:h-[80vh] lg:h-[85vh] max-h-[1000px] bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 dark:from-red-950/30 dark:via-orange-950/30 dark:to-yellow-950/30 relative overflow-hidden flex flex-col">
      {/* Animated background elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,0,0,0.15),transparent_50%)] dark:bg-[radial-gradient(circle_at_30%_20%,rgba(255,0,0,0.08),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(255,165,0,0.15),transparent_50%)] dark:bg-[radial-gradient(circle_at_70%_80%,rgba(255,165,0,0.08),transparent_50%)]" />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex-1 flex flex-col py-4 md:py-6 justify-center">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 md:mb-6 gap-3 md:gap-4 flex-shrink-0"
        >
          <div className="flex items-center gap-2 md:gap-3">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              className="relative w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/30"
            >
              <Zap className="w-5 h-5 md:w-6 md:h-6 text-white" />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-2xl border-2 border-white/20"
              />
            </motion.div>
            <div>
              <div className="flex items-center gap-1.5 md:gap-2 mb-1">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600 bg-clip-text text-transparent">
                  Flash Sales
                </h2>
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-yellow-500" />
                </motion.div>
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-xs md:text-sm font-medium">
                Limited time offers - Don&apos;t miss out! ⚡
              </p>
            </div>
          </div>
        </motion.div>

        {/* Flash Sales Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 lg:gap-6 flex-1 items-stretch">
          <AnimatePresence mode="popLayout">
            {flashSales.map((sale, index) => {
              const timeRemaining = getTimeRemaining(sale.startDate, sale.endDate)
              const progress = getSaleProgress(sale.startDate, sale.endDate)
              const isUrgent = timeRemaining && timeRemaining.hours < 6 && timeRemaining.days === 0
              
              return (
                <motion.div
                  key={sale._id}
                  initial={{ opacity: 0, y: 30, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ 
                    delay: index * 0.1,
                    type: "spring",
                    stiffness: 100,
                    damping: 15
                  }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="group relative"
                >
                  {/* Card Container */}
                  <div className="relative h-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-xl md:rounded-2xl shadow-xl border border-white/50 dark:border-gray-700/50 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/20 flex flex-col">
                    {/* Urgent Badge */}
                    {isUrgent && (
                      <motion.div
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="absolute top-4 right-4 z-20 px-3 py-1 bg-gradient-to-r from-red-600 to-orange-600 text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1"
                      >
                        <TrendingDown className="w-3 h-3" />
                        URGENT
                      </motion.div>
                    )}

                    {/* Image Section */}
                    {sale.image && (
                      <div className="relative h-32 md:h-36 lg:h-40 flex-shrink-0 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800">
                        <motion.img
                          src={sale.image}
                          alt={sale.title}
                          className="w-full h-full object-cover"
                          whileHover={{ scale: 1.1 }}
                          transition={{ duration: 0.5 }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0" />
                        
                        {/* Progress Bar Overlay */}
                        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-200/30 dark:bg-gray-700/50">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.5 }}
                            className="h-full bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500"
                          />
                        </div>
                      </div>
                    )}

                    {/* Content Section */}
                    <div className="p-3 md:p-4 flex-1 flex flex-col">
                      {/* Title and Badge */}
                      <div className="flex items-start justify-between mb-2 md:mb-3 gap-2">
                        <div className="flex-1">
                          <h3 className="text-base md:text-lg font-semibold text-gray-900 dark:text-white mb-1 leading-tight group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-1">
                            {sale.title}
                          </h3>
                          {sale.description && (
                            <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-1">
                              {sale.description}
                            </p>
                          )}
                        </div>
                        {sale.discountCode && (
                          <motion.div
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            className="px-2 py-1 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-lg text-xs font-bold shadow-lg flex-shrink-0"
                          >
                            FLASH
                          </motion.div>
                        )}
                      </div>

                      {/* Countdown Timer */}
                      <div className="mb-3 md:mb-4 p-2 md:p-3 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900/50 dark:to-gray-800/50 rounded-lg md:rounded-xl border border-gray-200/50 dark:border-gray-700/50">
                        <div className="flex items-center gap-1.5 mb-2">
                          <Clock className={`w-3 h-3 ${isUrgent ? 'text-red-500 animate-pulse' : 'text-gray-500'}`} />
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                            {timeRemaining?.status === 'starting' 
                              ? 'Starts in:' 
                              : timeRemaining?.status === 'ending' 
                              ? 'Ends in:' 
                              : 'Expired'}
                          </span>
                        </div>
                        {timeRemaining ? (
                          <div className="grid grid-cols-4 gap-1">
                            {timeRemaining.days > 0 && (
                              <motion.div
                                key={`days-${timeRemaining.days}`}
                                initial={{ scale: 1.2 }}
                                animate={{ scale: 1 }}
                                className="text-center"
                              >
                                <div className="text-lg md:text-xl font-extrabold bg-gradient-to-br from-red-600 to-orange-600 bg-clip-text text-transparent">
                                  {String(timeRemaining.days).padStart(2, '0')}
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">Days</div>
                              </motion.div>
                            )}
                            <motion.div
                              key={`hours-${timeRemaining.hours}`}
                              initial={{ scale: 1.2 }}
                              animate={{ scale: 1 }}
                              className="text-center"
                            >
                              <div className="text-lg md:text-xl font-extrabold bg-gradient-to-br from-red-600 to-orange-600 bg-clip-text text-transparent">
                                {String(timeRemaining.hours).padStart(2, '0')}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">Hours</div>
                            </motion.div>
                            <motion.div
                              key={`minutes-${timeRemaining.minutes}`}
                              initial={{ scale: 1.2 }}
                              animate={{ scale: 1 }}
                              className="text-center"
                            >
                              <div className="text-lg md:text-xl font-extrabold bg-gradient-to-br from-red-600 to-orange-600 bg-clip-text text-transparent">
                                {String(timeRemaining.minutes).padStart(2, '0')}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">Mins</div>
                            </motion.div>
                            <motion.div
                              key={`seconds-${timeRemaining.seconds}`}
                              initial={{ scale: 1.2 }}
                              animate={{ scale: 1 }}
                              className="text-center"
                            >
                              <div className={`text-lg md:text-xl font-extrabold ${isUrgent ? 'text-red-600 dark:text-red-400' : 'bg-gradient-to-br from-red-600 to-orange-600 bg-clip-text text-transparent'}`}>
                                {String(timeRemaining.seconds).padStart(2, '0')}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">Secs</div>
                            </motion.div>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-500 text-center py-1">Sale has ended</p>
                        )}
                      </div>

                      {/* Discount Code */}
                      {sale.discountCode && (
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="p-2 md:p-3 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/30 dark:to-primary-800/30 rounded-lg md:rounded-xl border border-primary-200/50 dark:border-primary-700/50 mb-3"
                        >
                          <div className="text-xs text-gray-600 dark:text-gray-400 mb-1 font-semibold uppercase tracking-wide">
                            Use Code:
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="font-mono font-bold text-primary-700 dark:text-primary-300 text-base md:text-lg tracking-wider">
                              {sale.discountCode}
                            </div>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={async (e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                try {
                                  await navigator.clipboard.writeText(sale.discountCode || '')
                                  toast.success('Discount code copied to clipboard!', {
                                    icon: '📋',
                                    duration: 2000,
                                  })
                                  analytics.discountCodeViewed(sale.discountCode || '')
                                } catch (error) {
                                  toast.error('Failed to copy code')
                                }
                              }}
                              className="ml-auto px-3 py-1 text-xs bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                            >
                              Copy
                            </motion.button>
                          </div>
                        </motion.div>
                      )}

                      {/* CTA Button */}
                      <motion.button
                        onClick={async (e) => {
                          e.preventDefault()
                          
                          try {
                            // Track click analytics
                            await api.post(`/promotions/${sale._id}/click`).catch(() => {})
                            
                            // Track flash sale click
                            trackEvent('flash_sale_click', 'promotion', sale._id)
                            
                            // Store discount code if available
                            if (sale.discountCode) {
                              console.log('[Flash Sale] Storing discount code:', sale.discountCode)
                              setDiscountCode(sale.discountCode)
                              // Also store in sessionStorage for cross-tab persistence
                              sessionStorage.setItem('flash_sale_discount', sale.discountCode)
                              sessionStorage.setItem('flash_sale_id', sale._id)
                              
                              // Show toast notification
                              try {
                                toast.success(
                                  `Discount code ${sale.discountCode} saved! It will be applied at checkout.`,
                                  {
                                    duration: 4000,
                                    icon: '🎉',
                                    style: {
                                      borderRadius: '10px',
                                      background: '#333',
                                      color: '#fff',
                                    },
                                  }
                                )
                                console.log('[Flash Sale] Toast notification shown')
                              } catch (error) {
                                console.error('[Flash Sale] Error showing toast:', error)
                              }
                            }
                            
                            // Build redirect URL
                            const baseUrl = sale.link || '/products'
                            const url = sale.discountCode 
                              ? `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}promo=${encodeURIComponent(sale.discountCode)}&flash_sale=${sale._id}`
                              : baseUrl
                            
                            // Navigate to products page
                            router.push(url)
                            
                            // Track navigation
                            trackEvent('flash_sale_navigate', 'conversion', sale._id)
                          } catch (error) {
                            console.error('Error handling flash sale click:', error)
                            // Fallback to simple navigation
                            router.push(sale.link || '/products')
                          }
                        }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="relative w-full px-3 md:px-4 py-2 md:py-3 bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600 text-white rounded-lg md:rounded-xl font-bold text-xs md:text-sm text-center shadow-lg shadow-red-500/30 overflow-hidden group/button cursor-pointer mt-auto"
                      >
                        <span className="relative z-10 flex items-center justify-center gap-2">
                          Shop Now
                          <motion.span
                            animate={{ x: [0, 4, 0] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          >
                            →
                          </motion.span>
                        </span>
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-red-700 via-orange-700 to-yellow-700 opacity-0 group-hover/button:opacity-100 transition-opacity"
                          initial={false}
                        />
                      </motion.button>
                    </div>

                    {/* Shine Effect */}
                    <div className="absolute inset-0 -z-10 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

