'use client'

import { useState, useEffect } from 'react'
import { Grid, List } from 'lucide-react'
import { ProductGridSkeleton } from '@clothing-shop/ui'
import ProductCard from './ProductCard'
import { api } from '@clothing-shop/utils'

interface ProductGridProps {
  products: any[]
  loading: boolean
}

export default function ProductGrid({ products, loading }: ProductGridProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [reviewCounts, setReviewCounts] = useState<Record<string, number>>({})

  useEffect(() => {
    if (products.length > 0 && viewMode === 'grid') {
      fetchReviewCounts()
    }
  }, [products, viewMode])

  const fetchReviewCounts = async () => {
    if (products.length === 0) return
    
    try {
      // Use batch endpoint to fetch all review counts in one request
      const productIds = products.map((p) => p._id)
      const response = await api.post('/reviews/counts/batch', {
        productIds,
      })
      
      const counts = response.data?.counts || {}
      setReviewCounts(counts)
    } catch (error: any) {
      console.warn('Failed to fetch batch review counts:', error.message)
      // Fallback: set all counts to 0
      const counts: Record<string, number> = {}
      products.forEach((product) => {
        counts[product._id] = 0
      })
      setReviewCounts(counts)
    }
  }

  if (loading) {
    return <ProductGridSkeleton count={6} />
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No products found</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-gray-600 dark:text-gray-400">
          Showing {products.length} products
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg ${
              viewMode === 'grid'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700'
            }`}
          >
            <Grid size={20} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg ${
              viewMode === 'list'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700'
            }`}
          >
            <List size={20} />
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product, index) => (
            <ProductCard
              key={product._id}
              product={product}
              index={index}
              variant="grid"
              reviewCount={reviewCounts[product._id] || 0}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {products.map((product, index) => (
            <ProductCard
              key={product._id}
              product={product}
              index={index}
              variant="list"
            />
          ))}
        </div>
      )}
    </div>
  )
}
