'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { api, formatCurrency } from '@clothing-shop/utils'
import { Star, Award, ArrowRight } from 'lucide-react'
import { ProductGridSkeleton } from '@clothing-shop/ui'

// Helper function to check if discount is active
function isDiscountActive(discount: any): boolean {
  if (!discount?.isActive || !discount?.percentage || discount.percentage <= 0) {
    return false
  }
  
  if (typeof window === 'undefined') {
    return discount.isActive && discount.percentage > 0
  }
  
  const now = new Date()
  const startDate = discount.startDate ? new Date(discount.startDate) : null
  const endDate = discount.endDate ? new Date(discount.endDate) : null
  
  if (startDate && now < startDate) return false
  if (endDate && now > endDate) return false
  
  return true
}

export default function BestSellers() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [reviewCounts, setReviewCounts] = useState<Record<string, number>>({})

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    if (products.length > 0) {
      fetchReviewCounts()
    }
  }, [products])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const response = await api.get('/products?bestSeller=true&limit=4')
      setProducts(response.data.products || [])
    } catch (error) {
      console.error('Error fetching best sellers:', error)
    } finally {
      setLoading(false)
    }
  }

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

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="text-center mb-10"
      >
        <h2 className="text-3xl md:text-4xl font-semibold mb-3 text-gray-900 dark:text-white">
          Best Sellers
        </h2>
        <div className="w-24 h-1 bg-yellow-600 mx-auto mb-10" />
      </motion.div>

      {loading ? (
        <ProductGridSkeleton count={4} />
      ) : (
        <>
          {products.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
            >
              {products.map((product, index) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="group relative bg-white dark:bg-gray-800 rounded-lg overflow-hidden hover:shadow-md transition-all"
                >
                  <Link href={`/products/${product.slug || product._id}`}>
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-white dark:bg-gray-50 flex items-center justify-center">
                      <Image
                        src={product.images?.[0]?.url || '/placeholder.jpg'}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                        className="object-contain group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        quality={85}
                      />
                      <div className="absolute top-2 left-2">
                        <span className="px-2 py-1 bg-yellow-600 text-white text-xs font-semibold rounded flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          Best Seller
                        </span>
                      </div>
                      {product.compareAtPrice && product.compareAtPrice > product.price && (
                        <div className="absolute top-2 right-2">
                          <span className="px-2 py-1 bg-red-500 text-white text-xs font-semibold rounded">
                            Sale
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="p-3">
                    {/* Product Name - Centered */}
                    <Link href={`/products/${product.slug || product._id}`}>
                      <h3 className="font-medium text-sm mb-2 text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2 text-center">
                        {product.name}
                      </h3>
                    </Link>
                    
                    {/* Reviews - Centered */}
                    <div className="flex items-center justify-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      ))}
                      <span className="text-xs text-gray-600 dark:text-gray-400 ml-1">
                        {reviewCounts[product._id] || 0} {reviewCounts[product._id] === 1 ? 'review' : 'reviews'}
                      </span>
                    </div>
                    
                    {/* Price and Discount - Centered on One Line */}
                    <div className="flex items-center justify-center gap-2 flex-wrap mb-3">
                      {(() => {
                        // Calculate discount
                        let finalPrice = product.price
                        let hasActiveDiscount = false
                        let discountPercentage = 0
                        
                        if (product.discount && 
                            product.discount.percentage && 
                            product.discount.percentage > 0) {
                          discountPercentage = product.discount.percentage
                          if (isDiscountActive(product.discount) || product.discount.percentage > 0) {
                            hasActiveDiscount = true
                            finalPrice = (product.price * (100 - product.discount.percentage)) / 100
                          }
                        }
                        
                        // Fallback to compareAtPrice
                        const compareAtPriceDiscount = product.compareAtPrice && product.compareAtPrice > product.price
                          ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
                          : 0
                        
                        return (
                          <>
                            {/* Regular Price */}
                            <span className="text-xs text-gray-500 dark:text-gray-400 line-through">
                              {formatCurrency(hasActiveDiscount ? product.price : (product.compareAtPrice || product.price))}
                            </span>
                            
                            {/* Sale Price */}
                        <span className="text-base font-semibold text-primary-600 dark:text-primary-400">
                              {formatCurrency(finalPrice)}
                        </span>
                            
                            {/* Discount Percentage */}
                            {(hasActiveDiscount || compareAtPriceDiscount > 0) && (
                              <span className="text-sm font-bold text-red-600 dark:text-red-400">
                                {hasActiveDiscount ? discountPercentage : compareAtPriceDiscount}% off
                          </span>
                        )}
                          </>
                        )
                      })()}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">No best sellers available</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
