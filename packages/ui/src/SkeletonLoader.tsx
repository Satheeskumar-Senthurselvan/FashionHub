'use client'

import { motion } from 'framer-motion'

interface SkeletonLoaderProps {
  type?: 'product' | 'table' | 'card' | 'text' | 'image' | 'custom'
  count?: number
  className?: string
  children?: React.ReactNode
}

export function SkeletonLoader({ type = 'custom', count = 1, className = '', children }: SkeletonLoaderProps) {
  const renderSkeleton = () => {
    switch (type) {
      case 'product':
        return (
          <div className="animate-pulse">
            <div className="bg-gray-200 dark:bg-gray-700 h-64 rounded-lg mb-4" />
            <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded mb-2" />
            <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-2/3" />
          </div>
        )
      case 'table':
        return (
          <div className="animate-pulse space-y-3">
            <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded" />
            <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded" />
            <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded" />
          </div>
        )
      case 'card':
        return (
          <div className="animate-pulse bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="bg-gray-200 dark:bg-gray-700 h-6 rounded w-3/4 mb-4" />
            <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded mb-2" />
            <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-5/6" />
          </div>
        )
      case 'text':
        return (
          <div className="animate-pulse space-y-2">
            <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-full" />
            <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-5/6" />
            <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-4/6" />
          </div>
        )
      case 'image':
        return (
          <div className="animate-pulse">
            <div className="bg-gray-200 dark:bg-gray-700 h-full w-full rounded-lg" />
          </div>
        )
      default:
        return children || <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded animate-pulse" />
    }
  }

  if (count > 1) {
    return (
      <div className={className}>
        {Array.from({ length: count }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            {renderSkeleton()}
          </motion.div>
        ))}
      </div>
    )
  }

  return <div className={className}>{renderSkeleton()}</div>
}

// Product Grid Skeleton
export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="animate-pulse"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
            <div className="bg-gray-200 dark:bg-gray-700 h-64" />
            <div className="p-4 space-y-3">
              <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-3/4" />
              <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-1/2" />
              <div className="flex items-center justify-between pt-2">
                <div className="bg-gray-200 dark:bg-gray-700 h-6 rounded w-20" />
                <div className="bg-gray-200 dark:bg-gray-700 h-10 w-10 rounded-lg" />
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

// Table Skeleton
export function TableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="animate-pulse">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="bg-gray-100 dark:bg-gray-700 h-12 flex gap-4 px-4 items-center">
          {Array.from({ length: columns }).map((_, i) => (
            <div key={i} className="bg-gray-200 dark:bg-gray-600 h-4 rounded flex-1" />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="border-b border-gray-200 dark:border-gray-700 h-16 flex gap-4 px-4 items-center">
            {Array.from({ length: columns }).map((_, colIndex) => (
              <div
                key={colIndex}
                className="bg-gray-200 dark:bg-gray-700 h-4 rounded flex-1"
                style={{ width: colIndex === 0 ? '60%' : '100%' }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

// Dashboard Stats Skeleton
export function StatsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.1 }}
          className="animate-pulse bg-white dark:bg-gray-800 rounded-lg shadow-md p-6"
        >
          <div className="bg-gray-200 dark:bg-gray-700 h-5 rounded w-2/3 mb-4" />
          <div className="bg-gray-200 dark:bg-gray-700 h-8 rounded w-1/3" />
        </motion.div>
      ))}
    </div>
  )
}

// Form Skeleton
export function FormSkeleton({ fields = 5 }: { fields?: number }) {
  return (
    <div className="animate-pulse bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 space-y-6">
      <div className="bg-gray-200 dark:bg-gray-700 h-8 rounded w-1/3" />
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-1/4" />
          <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-full" />
        </div>
      ))}
      <div className="flex gap-4 pt-4">
        <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-24" />
        <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-24" />
      </div>
    </div>
  )
}

// Blog Post Skeleton
export function BlogPostSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid md:grid-cols-3 gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="animate-pulse bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden"
        >
          <div className="bg-gray-200 dark:bg-gray-700 h-48" />
          <div className="p-6 space-y-3">
            <div className="bg-gray-200 dark:bg-gray-700 h-5 rounded w-3/4" />
            <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-1/2" />
            <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-full" />
            <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-5/6" />
          </div>
        </motion.div>
      ))}
    </div>
  )
}

// Page Skeleton (for full page loads)
export function PageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="animate-pulse">
        <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-1/3 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <div className="bg-gray-200 dark:bg-gray-700 h-5 rounded w-2/3 mb-4" />
              <div className="bg-gray-200 dark:bg-gray-700 h-8 rounded w-1/3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

