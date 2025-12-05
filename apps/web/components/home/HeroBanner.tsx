'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { api } from '@clothing-shop/utils'
import { ArrowRight, Sparkles } from 'lucide-react'

export default function HeroBanner() {
  const [banners, setBanners] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set())

  useEffect(() => {
    fetchBanners()
  }, [])

  const fetchBanners = async () => {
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
    }
  }
  
  const setDefaultBanners = () => {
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

  if (banners.length === 0) return null

  const currentBanner = banners[currentIndex]

  return (
    <div className="relative h-[600px] md:h-[700px] lg:h-[800px] overflow-hidden bg-gray-900">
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
                {/* Badge/Tag */}
                {currentBanner.title && (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
                    className="inline-flex items-center gap-2 mb-4"
                  >
                    <span className="px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs md:text-sm font-medium text-white border border-white/20">
                      <Sparkles className="w-3 h-3 md:w-4 md:h-4 inline mr-1.5" />
                      {currentBanner.title.includes('Collection') ? 'New Collection' : 'Featured'}
                    </span>
                  </motion.div>
                )}
                
                {/* Main Title */}
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold mb-3 md:mb-4 leading-tight tracking-tight">
                  <span className="block">{currentBanner.title}</span>
                </h1>
                
                {/* Subtitle */}
                {currentBanner.subtitle && (
                  <p className="text-sm sm:text-base md:text-lg lg:text-xl mb-4 md:mb-6 text-white/95 font-normal leading-relaxed max-w-xl">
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
                    className="group inline-flex items-center gap-2 bg-white text-gray-900 px-6 md:px-8 py-3 md:py-4 rounded-lg md:rounded-xl font-semibold hover:bg-gray-100 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105"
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

      {/* Modern Navigation Arrows */}
      {banners.length > 1 && (
        <>
          <button
            onClick={() => setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length)}
            className="absolute left-2 md:left-4 top-1/2 transform -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300 border border-white/20 hover:border-white/40 shadow-lg"
            aria-label="Previous slide"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={() => setCurrentIndex((prev) => (prev + 1) % banners.length)}
            className="absolute right-2 md:right-4 top-1/2 transform -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300 border border-white/20 hover:border-white/40 shadow-lg"
            aria-label="Next slide"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}
    </div>
  )
}
