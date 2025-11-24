'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { api } from '@clothing-shop/utils'
import { Package } from 'lucide-react'
import ProductCard from '@/components/products/ProductCard'

interface ProductRecommendationsProps {
  currentProductId?: string
  categoryId?: string
  limit?: number
}

export default function ProductRecommendations({ 
  currentProductId, 
  categoryId, 
  limit = 4 
}: ProductRecommendationsProps) {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRecommendations()
  }, [currentProductId, categoryId])

  const fetchRecommendations = async () => {
    setLoading(true)
    try {
      const params: any = { limit }
      if (categoryId) params.category = categoryId
      
      const response = await api.get('/products', { params })
      let fetchedProducts = response.data.products || []
      
      // Exclude current product if provided
      if (currentProductId) {
        fetchedProducts = fetchedProducts.filter((p: any) => p._id !== currentProductId)
      }
      
      // Shuffle and take limit
      const shuffled = fetchedProducts.sort(() => 0.5 - Math.random())
      setProducts(shuffled.slice(0, limit))
    } catch (error) {
      console.error('Error fetching recommendations:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading || products.length === 0) return null

  return (
    <div className="mb-16">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
          <Package className="w-6 h-6 text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">You May Also Like</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">Customers who viewed this also bought</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product, index) => (
          <ProductCard
            key={product._id}
            product={product}
            index={index}
            variant="compact"
            showQuickView={true}
            showWishlist={true}
          />
        ))}
      </div>
    </div>
  )
}
