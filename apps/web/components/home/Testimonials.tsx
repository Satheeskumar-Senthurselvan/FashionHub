'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { api } from '@clothing-shop/utils'
import { Star, MessageSquare } from 'lucide-react'

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<any[]>([])

  useEffect(() => {
    fetchTestimonials()
  }, [])

  const fetchTestimonials = async () => {
    try {
      const response = await api.get('/content/testimonials')
      if (response.data?.data) {
        setTestimonials(response.data.data)
        return
      }
    } catch (error: any) {
      // Silently handle 404s and other errors
      if (!error.silent && !error.isContent404 && error.response?.status !== 404) {
        console.error('Error fetching testimonials:', error)
      }
    }
    // Default testimonials
    setTestimonials([
      {
        name: 'Sarah Johnson',
        role: 'Fashion Enthusiast',
        comment: 'Amazing quality and fast shipping! Love my new wardrobe.',
        rating: 5,
        image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      },
      {
        name: 'Michael Chen',
        role: 'Style Blogger',
        comment: 'The best clothing store I\'ve shopped at. Highly recommended!',
        rating: 5,
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      },
      {
        name: 'Emily Davis',
        role: 'Customer',
        comment: 'Great customer service and beautiful products. Will shop again!',
        rating: 5,
        image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      },
    ])
  }

  return (
    <div>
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
        <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
          What Our Customers Say
        </h2>
        <div className="w-24 h-1 bg-primary-600 mx-auto mb-6" />
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Real feedback from real customers who love our products
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-8"
      >
        {testimonials.map((testimonial, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -5 }}
            className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center gap-1 mb-4">
              {[...Array(testimonial.rating || 5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <p className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed italic">
              "{testimonial.comment}"
            </p>
            <div className="flex items-center gap-4">
              {testimonial.image && (
                <div className="w-12 h-12 rounded-full overflow-hidden bg-gradient-to-br from-primary-400 to-purple-500 flex-shrink-0">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{testimonial.name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{testimonial.role}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}
