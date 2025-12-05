'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { api } from '@clothing-shop/utils'
import { Star, MessageSquare, Quote } from 'lucide-react'
import Image from 'next/image'

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTestimonials()
  }, [])

  const fetchTestimonials = async () => {
    setLoading(true)
    try {
      // Use the testimonials endpoint which already filters for 4+ star approved reviews
      const response = await api.get('/reviews/testimonials?limit=20')
      
      // Handle different response structures
      let reviewsData = null
      if (Array.isArray(response.data)) {
        reviewsData = response.data
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        reviewsData = response.data.data
      } else if (response.data?.reviews && Array.isArray(response.data.reviews)) {
        reviewsData = response.data.reviews
      } else if (response.data?.testimonials && Array.isArray(response.data.testimonials)) {
        reviewsData = response.data.testimonials
      }
      
      if (reviewsData && reviewsData.length > 0) {
        console.log('Raw testimonials data from API:', reviewsData)
        
        // Transform reviews to testimonials format
        const transformed = reviewsData
          .filter((review: any) => {
            // Only include reviews with comments
            const hasComment = review.comment || review.title || review.review
            if (!hasComment) {
              console.warn('Skipping review without comment:', review._id)
            }
            return hasComment
          })
          .map((review: any) => ({
            id: review._id || review.id,
            name: review.user?.name || review.userName || 'Anonymous',
            role: review.user?.role === 'customer' ? 'Customer' : (review.user?.role || 'Customer'),
            comment: review.comment || review.title || review.review || '',
            rating: review.rating || 5,
            image: review.user?.image || review.user?.avatar || review.userImage || null,
            productName: review.product?.name || review.productName,
            createdAt: review.createdAt || review.date,
          }))
        
        if (transformed.length > 0) {
          console.log(`✅ Successfully loaded ${transformed.length} testimonials from database`)
          setTestimonials(transformed)
        } else {
          console.warn('⚠️ No valid testimonials found after filtering, using defaults')
          setTestimonials(getDefaultTestimonials())
        }
      } else {
        console.warn('⚠️ No testimonials data found in API response (empty array or null), using defaults')
        console.log('API Response:', response.data)
        // Fallback to default testimonials if no reviews
        setTestimonials(getDefaultTestimonials())
      }
    } catch (error: any) {
      console.error('Error fetching testimonials:', error)
      // Only use defaults if there's a real error (not just empty data)
      if (error.response?.status !== 404) {
        console.error('API error details:', error.response?.data || error.message)
      }
      // Fallback to default testimonials
      setTestimonials(getDefaultTestimonials())
    } finally {
      setLoading(false)
    }
  }

  const getDefaultTestimonials = () => {
    // In production, return empty array to avoid showing dummy data
    // Only show defaults in development for testing
    if (process.env.NODE_ENV === 'production') {
      return []
    }
    // Development fallback only
    return [
      {
        id: '1',
        name: 'Sarah Johnson',
        role: 'Fashion Enthusiast',
        comment: 'Amazing quality and fast shipping! Love my new wardrobe.',
        rating: 5,
        image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      },
      {
        id: '2',
        name: 'Michael Chen',
        role: 'Style Blogger',
        comment: 'The best clothing store I\'ve shopped at. Highly recommended!',
        rating: 5,
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      },
      {
        id: '3',
        name: 'Emily Davis',
        role: 'Customer',
        comment: 'Great customer service and beautiful products. Will shop again!',
        rating: 5,
        image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      },
      {
        id: '4',
        name: 'David Wilson',
        role: 'Fashion Lover',
        comment: 'Excellent quality and perfect fit. Very satisfied with my purchase!',
        rating: 5,
        image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      },
      {
        id: '5',
        name: 'Lisa Anderson',
        role: 'Happy Customer',
        comment: 'Fast delivery and great prices. Will definitely order again!',
        rating: 5,
        image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
      },
    ]
  }

  // Duplicate testimonials for seamless infinite scroll (2 sets for -50% animation)
  const duplicatedTestimonials = testimonials.length > 0 
    ? [...testimonials, ...testimonials]
    : []

  // Hide section if no testimonials in production
  if (!loading && testimonials.length === 0 && process.env.NODE_ENV === 'production') {
    return null
  }

  if (loading) {
    return (
      <div>
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-4">
            <MessageSquare className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-3xl md:text-4xl font-semibold mb-3 text-gray-900 dark:text-white">
            What Our Customers Say
          </h2>
          <div className="w-24 h-1 bg-primary-600 mx-auto mb-6" />
        </div>
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="text-center mb-16"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-4">
          <MessageSquare className="w-8 h-8 text-primary-600 dark:text-primary-400" />
        </div>
        <h2 className="text-3xl md:text-4xl font-semibold mb-3 text-gray-900 dark:text-white">
          What Our Customers Say
        </h2>
        <div className="w-24 h-1 bg-primary-600 mx-auto mb-6" />
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Real feedback from real customers who love our products
        </p>
      </motion.div>

      {/* Infinite Scrolling Carousel - Right to Left */}
      <div className="relative w-full overflow-hidden">
        <div className="flex gap-4 animate-scroll-right-to-left" style={{ width: 'max-content' }}>
          {duplicatedTestimonials.map((testimonial, index) => (
            <div
              key={`${testimonial.id}-${index}`}
              className="flex-shrink-0 w-[300px] md:w-[320px]"
            >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -5, scale: 1.01 }}
                  className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-md hover:shadow-lg transition-all border border-gray-200 dark:border-gray-700 h-full flex flex-col"
                >
                  {/* Quote Icon */}
                  <div className="mb-3">
                    <Quote className="w-6 h-6 text-primary-600 dark:text-primary-400 opacity-20" />
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(testimonial.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>

                  {/* Comment */}
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-4 leading-relaxed flex-grow italic line-clamp-4">
                    &quot;{testimonial.comment}&quot;
                  </p>

                  {/* Customer Info */}
                  <div className="flex items-center gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-primary-400 to-purple-500 flex-shrink-0 flex items-center justify-center">
                      {testimonial.image ? (
                        <Image
                          src={testimonial.image}
                          alt={testimonial.name}
                          width={40}
                          height={40}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-white font-bold text-sm">
                          {testimonial.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{testimonial.name}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{testimonial.role}</p>
                      {testimonial.productName && (
                        <p className="text-xs text-primary-600 dark:text-primary-400 mt-0.5 truncate">
                          {testimonial.productName}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
            </div>
          ))}
        </div>

        {/* Gradient overlays for fade effect */}
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-gray-50 dark:from-gray-800 to-transparent pointer-events-none z-10" />
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-gray-50 dark:from-gray-800 to-transparent pointer-events-none z-10" />
      </div>

    </div>
  )
}
