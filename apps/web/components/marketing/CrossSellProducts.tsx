'use client'

import { useEffect, useState } from 'react'
import { api } from '@clothing-shop/utils'
import { Package } from 'lucide-react'
import ProductCard from '@/components/products/ProductCard'

interface CrossSellProductsProps {
  currentProductId: string
  currentCategoryId?: string
}

export default function CrossSellProducts({ currentProductId, currentCategoryId }: CrossSellProductsProps) {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
  }, [currentProductId, currentCategoryId])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (currentCategoryId) {
        params.append('category', currentCategoryId)
      }
      params.append('limit', '4')
      params.append('exclude', currentProductId)

      const response = await api.get(`/products?${params.toString()}`)
      setProducts(response.data.products?.slice(0, 4) || [])
    } catch (error) {
      console.error('Error fetching cross-sell products:', error)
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
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Frequently Bought Together</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">Complete your look with these complementary items</p>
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

