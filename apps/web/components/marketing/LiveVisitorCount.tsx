'use client'

import { useState, useEffect } from 'react'
import { Users, Eye } from 'lucide-react'
import { motion } from 'framer-motion'

export default function LiveVisitorCount() {
  const [count, setCount] = useState(0)
  const [hasRealData, setHasRealData] = useState(false)

  useEffect(() => {
    // In production, only show if we have real analytics data
    // In development, simulate for testing
    if (process.env.NODE_ENV === 'production') {
      // TODO: Replace with real analytics API call
      // For now, hide in production to avoid showing fake data
      setHasRealData(false)
      return
    }

    // Development: Simulate live visitor count for testing
    const baseCount = Math.floor(Math.random() * 20) + 15
    setCount(baseCount)
    setHasRealData(true)

    const interval = setInterval(() => {
      setCount((prev) => {
        const change = Math.floor(Math.random() * 3) - 1 // -1, 0, or 1
        return Math.max(10, prev + change)
      })
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  // Hide in production if no real data
  if (!hasRealData) {
    return null
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="fixed bottom-4 right-4 z-40 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-3 hidden md:block"
    >
      <div className="flex items-center gap-2 text-sm">
        <div className="relative">
          <Users className="w-4 h-4 text-primary-600 dark:text-primary-400" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        </div>
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">
            <span className="text-primary-600 dark:text-primary-400">{count}</span> people viewing
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
            <Eye className="w-3 h-3" />
            Right now
          </p>
        </div>
      </div>
    </motion.div>
  )
}

