'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { api } from '@clothing-shop/utils'
import { ArrowRight } from 'lucide-react'

export default function HeroBanner() {
  const [banners, setBanners] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBanners()
  }, [])

  const fetchBanners = async () => {
    setLoading(true)
    try {
      const response = await api.get('/content/hero-banners')
      if (response.data?.data) {
        setBanners(response.data.data)
      } else {
        setDefaultBanners()
      }
    } catch (error: any) {
      // Default banner on error (including 404)
      // Don't log content 404s
      if (!error.silent && !error.isContent404 && error.response?.status !== 404) {
        console.error('Error fetching banners:', error)
      }
      setDefaultBanners()
    } finally {
      setLoading(false)
    }
  }
  
  const setDefaultBanners = () => {
    // In production, don't show dummy data - return empty array
    // Only show defaults in development for testing
    if (process.env.NODE_ENV === 'production') {
      setBanners([])
      return
    }
    // Development fallback only
    setBanners([
      {
        title: 'New Collection 2024',
        subtitle: 'Discover the latest trends',
        image: '/images/1.jpg',
        link: '/products',
        buttonText: 'Shop Now',
      },
      {
        title: 'Summer Sale',
        subtitle: 'Up to 50% off on selected items',
        image: '/images/2.jpg',
        link: '/products',
        buttonText: 'Shop Now',
      },
      {
        title: 'New Arrivals',
        subtitle: 'Check out our latest collection',
        image: '/images/4.jpg',
        link: '/products',
        buttonText: 'Explore',
      },
    ])
  }

  useEffect(() => {
    if (banners.length > 1) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % banners.length)
      }, 5000)
      return () => clearInterval(timer)
    }
  }, [banners.length])

  // Preload next banner image for smoother transitions
  useEffect(() => {
    if (banners.length > 1) {
      const nextIndex = (currentIndex + 1) % banners.length
      const nextBanner = banners[nextIndex]
      if (nextBanner?.image) {
        const link = document.createElement('link')
        link.rel = 'preload'
        link.as = 'image'
        link.href = nextBanner.image
        document.head.appendChild(link)
        return () => {
          document.head.removeChild(link)
        }
      }
    }
  }, [currentIndex, banners])

  // Hide section if no banners in production (after loading)
  if (!loading && banners.length === 0 && process.env.NODE_ENV === 'production') {
    return null
  }

  // Loading skeleton
  if (loading) {
    return (
      <div className="relative h-[70vh] md:h-[80vh] lg:h-[85vh] min-h-[600px] max-h-[1000px] overflow-hidden bg-gray-900 animate-pulse">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-800 via-gray-700 to-gray-900" />
        <div className="relative z-10 h-full flex items-center">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-2xl">
              <div className="h-12 md:h-16 lg:h-20 w-3/4 bg-gray-600/50 rounded-lg mb-4" />
              <div className="h-6 md:h-8 w-2/3 bg-gray-600/50 rounded-lg mb-6" />
              <div className="h-12 md:h-14 w-32 bg-gray-600/50 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (banners.length === 0) return null

  const currentBanner = banners[currentIndex]

  return (
    <div className="relative h-[70vh] md:h-[80vh] lg:h-[85vh] min-h-[600px] max-h-[1000px] overflow-hidden bg-gray-900">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
          className="absolute inset-0"
        >
          {/* Background Image - Positioned to preserve heads/faces */}
          <div className="absolute inset-0">
            {currentBanner.image && !imageErrors.has(currentIndex) ? (
              <Image
                src={currentBanner.image}
                alt={currentBanner.title || 'Banner image'}
                fill
                priority={currentIndex === 0}
                quality={95}
                sizes="100vw"
                className="object-cover"
                style={{
                  objectFit: 'cover',
                  objectPosition: 'center top', // Focus on top to preserve heads
                }}
                onError={() => {
                  setImageErrors((prev) => new Set(prev).add(currentIndex))
                }}
              />
            ) : currentBanner.image ? (
              // Fallback to background-image if Next.js Image fails
              <div
                className="absolute inset-0 bg-cover bg-top"
                style={{ 
                  backgroundImage: `url(${currentBanner.image})`,
                  backgroundPosition: 'center top'
                }}
              />
            ) : null}
            
            {/* Modern Gradient Overlay - Lighter on top to preserve faces, darker at bottom */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-black/80" />
            
            {/* Additional subtle gradient from sides for better text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/20" />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Content Container - Modern Layout */}
      <div className="relative z-10 h-full flex items-center">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={{ delay: 0.2, duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
                className="text-white"
              >
                {/* Main Title */}
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-semibold mb-3 md:mb-4 leading-tight tracking-tight">
                  <span className="block">{currentBanner.title}</span>
                </h1>
                
                {/* Subtitle */}
                {currentBanner.subtitle && (
                  <p className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl mb-4 md:mb-6 text-white/95 font-normal leading-relaxed max-w-xl">
                    {currentBanner.subtitle}
                  </p>
                )}
                
                {/* CTA Button - Modern Design */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                >
                  <Link
                    href={currentBanner.link || '/products'}
                    className="group inline-flex items-center gap-2 bg-white text-gray-900 px-6 md:px-8 py-3 md:py-4 rounded-lg md:rounded-xl font-semibold hover:bg-gray-100 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1"
                  >
                    <span>{currentBanner.buttonText || 'Shop Now'}</span>
                    <ArrowRight className="w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </Link>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Modern Dots Indicator */}
      {banners.length > 1 && (
        <div className="absolute bottom-6 md:bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex items-center space-x-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`transition-all duration-300 rounded-full ${
                index === currentIndex 
                  ? 'w-10 h-2 bg-white shadow-lg' 
                  : 'w-2 h-2 bg-white/40 hover:bg-white/60'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}

    </div>
  )
}
