'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { api } from '@clothing-shop/utils'

export default function HeroBanner() {
  const [banners, setBanners] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)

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

  if (banners.length === 0) return null

  const currentBanner = banners[currentIndex]

  return (
    <div className="relative h-[600px] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${currentBanner.image})` }}
          >
            <div className="absolute inset-0 bg-black bg-opacity-40" />
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 h-full flex items-center justify-center">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center text-white px-4"
        >
          <h1 className="text-5xl md:text-7xl font-bold mb-4">{currentBanner.title}</h1>
          <p className="text-xl md:text-2xl mb-8">{currentBanner.subtitle}</p>
          <Link
            href={currentBanner.link || '/products'}
            className="inline-block bg-white text-gray-900 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            {currentBanner.buttonText || 'Shop Now'}
          </Link>
        </motion.div>
      </div>

      {/* Dots Indicator */}
      {banners.length > 1 && (
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-colors ${
                index === currentIndex ? 'bg-white' : 'bg-white bg-opacity-50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

