'use client'

import { Shield, Truck, RotateCcw, CreditCard, Award, HeadphonesIcon } from 'lucide-react'
import { motion } from 'framer-motion'

export default function TrustBadges() {
  const badges = [
    {
      icon: Shield,
      text: 'Secure Payment',
      subtext: 'SSL Encrypted',
      color: 'text-green-600 dark:text-green-400'
    },
    {
      icon: Truck,
      text: 'Free Shipping',
      subtext: 'Over Rs. 5,000',
      color: 'text-blue-600 dark:text-blue-400'
    },
    {
      icon: RotateCcw,
      text: 'Easy Returns',
      subtext: '30 Days',
      color: 'text-purple-600 dark:text-purple-400'
    },
    {
      icon: CreditCard,
      text: 'Multiple Payment',
      subtext: 'Options Available',
      color: 'text-orange-600 dark:text-orange-400'
    },
    {
      icon: Award,
      text: 'Quality Guaranteed',
      subtext: 'Premium Products',
      color: 'text-yellow-600 dark:text-yellow-400'
    },
    {
      icon: HeadphonesIcon,
      text: '24/7 Support',
      subtext: 'Always Here',
      color: 'text-pink-600 dark:text-pink-400'
    },
  ]

  return (
    <div className="bg-white dark:bg-gray-800 border-t border-b border-gray-200 dark:border-gray-700 py-6">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {badges.map((badge, index) => {
            const Icon = badge.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex flex-col items-center text-center group cursor-pointer"
              >
                <div className={`w-12 h-12 ${badge.color} bg-${badge.color.split('-')[1]}-50 dark:bg-${badge.color.split('-')[1]}-900/20 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6" />
                </div>
                <p className="text-xs font-semibold text-gray-900 dark:text-white">{badge.text}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{badge.subtext}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

