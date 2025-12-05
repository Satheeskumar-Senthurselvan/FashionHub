'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { LoadingButton } from '@clothing-shop/ui'
import { Mail, ArrowRight } from 'lucide-react'
import { subscribeNewsletter } from '@/lib/email'
import { analytics } from '@/lib/analytics'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const result = await subscribeNewsletter(email)
      if (result.success) {
        toast.success('Successfully subscribed to newsletter!')
        setEmail('')
        analytics.newsletterSubscribe(email)
      } else {
        toast.error(result.error || 'Failed to subscribe. Please try again.')
      }
    } catch (error) {
      toast.error('Failed to subscribe. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="max-w-4xl mx-auto text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        className="inline-block mb-6"
      >
        <span className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold flex items-center gap-2 justify-center">
          <Mail className="w-4 h-4" />
          Newsletter
        </span>
      </motion.div>

      <h2 className="text-3xl md:text-4xl font-semibold mb-4 text-white">
        Stay Updated with Latest Trends
      </h2>
      <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
        Subscribe to our newsletter and never miss out on the latest fashion tips, style guides, and exclusive offers.
      </p>
      
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            required
            className="flex-1 px-6 py-4 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white/50 bg-white"
          />
          <LoadingButton
            type="submit"
            isLoading={isLoading}
            className="group px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {!isLoading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
            {isLoading ? 'Subscribing...' : 'Subscribe'}
          </LoadingButton>
        </div>
        <p className="text-sm text-white/80 mt-4">
          By subscribing, you agree to our Privacy Policy. Unsubscribe at any time.
        </p>
      </form>
    </motion.div>
  )
}
