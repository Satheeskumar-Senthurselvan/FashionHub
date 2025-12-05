'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { formatCurrency } from '@clothing-shop/utils'
import { Eye } from 'lucide-react'

export default function RecentlyViewed() {
  const [products, setProducts] = useState<any[]>([])

  useEffect(() => {
    const viewed = localStorage.getItem('recentlyViewed')
    if (viewed) {
      try {
        const parsed = JSON.parse(viewed)
        setProducts(parsed.slice(0, 8)) // Show last 8 viewed products
      } catch (error) {
        console.error('Error parsing recently viewed:', error)
      }
    }
  }, [])

  if (products.length === 0) return null

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Eye className="text-primary-600" size={24} />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Recently Viewed</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {products.map((product, index) => (
          <motion.div
            key={product._id || index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Link
              href={`/products/${product.slug || product._id}`}
              className="block group"
            >
              <div className="relative aspect-[3/4] w-full rounded-lg overflow-hidden bg-white dark:bg-gray-50 mb-2 flex items-center justify-center">
                <Image
                  src={product.images?.[0]?.url || '/placeholder.jpg'}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 768px) 50vw, (max-width: 1024px) 25vw, 12.5vw"
                  className="object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {product.name}
              </p>
              <p className="text-sm text-primary-600 dark:text-primary-400 font-bold">
                {formatCurrency(product.price)}
              </p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export function addToRecentlyViewed(product: any) {
  try {
    const viewed = localStorage.getItem('recentlyViewed')
    let products = viewed ? JSON.parse(viewed) : []
    
    // Remove if already exists
    products = products.filter((p: any) => p._id !== product._id)
    
    // Add to beginning
    products.unshift({
      _id: product._id,
      name: product.name,
      price: product.price,
      images: product.images,
      slug: product.slug,
    })
    
    // Keep only last 20
    products = products.slice(0, 20)
    
    localStorage.setItem('recentlyViewed', JSON.stringify(products))
  } catch (error) {
    console.error('Error saving recently viewed:', error)
  }
}

