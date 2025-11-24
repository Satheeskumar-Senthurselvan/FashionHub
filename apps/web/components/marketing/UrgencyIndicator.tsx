'use client'

import { Clock, TrendingDown } from 'lucide-react'
import { motion } from 'framer-motion'

interface UrgencyIndicatorProps {
  stock?: number
  saleEndsAt?: string
  discount?: number
}

export default function UrgencyIndicator({ stock, saleEndsAt, discount }: UrgencyIndicatorProps) {
  const isLowStock = stock !== undefined && stock < 10 && stock > 0
  const isOutOfStock = stock === 0

  if (isOutOfStock) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-sm font-semibold">
        <TrendingDown className="w-4 h-4" />
        Out of Stock
      </div>
    )
  }

  if (isLowStock) {
    return (
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="inline-flex items-center gap-2 px-3 py-1.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 rounded-lg text-sm font-semibold"
      >
        <Clock className="w-4 h-4" />
        Only {stock} left in stock!
      </motion.div>
    )
  }

  if (saleEndsAt) {
    const endDate = new Date(saleEndsAt)
    const now = new Date()
    const hoursLeft = Math.floor((endDate.getTime() - now.getTime()) / (1000 * 60 * 60))

    if (hoursLeft > 0 && hoursLeft < 24) {
      return (
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-sm font-semibold"
        >
          <Clock className="w-4 h-4" />
          Sale ends in {hoursLeft}h!
        </motion.div>
      )
    }
  }

  if (discount && discount > 0) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg text-sm font-semibold">
        <TrendingDown className="w-4 h-4" />
        {discount}% OFF
      </div>
    )
  }

  return null
}

