'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { api, useCartStore, formatCurrency } from '@clothing-shop/utils'
import { ShoppingCart, Star, Award, ArrowRight } from 'lucide-react'
import { ProductGridSkeleton } from '@clothing-shop/ui'

export default function BestSellers() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    fetchProducts()
  }, [])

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

  const handleAddToCart = (product: any) => {
    addItem({
      product,
      quantity: 1,
    })
  }

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="text-center mb-16"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 rounded-full mb-4">
          <Award className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
        </div>
        <h2 className="text-3xl md:text-4xl font-semibold mb-3 text-gray-900 dark:text-white">
          Best Sellers
        </h2>
        <div className="w-24 h-1 bg-yellow-600 mx-auto mb-4" />
        <p className="text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Customer favorites that everyone loves
        </p>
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
                    <Link href={`/products/${product.slug || product._id}`}>
                      <h3 className="font-medium text-sm mb-1.5 text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2">
                        {product.name}
                      </h3>
                    </Link>
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <span className="text-base font-semibold text-primary-600 dark:text-primary-400">
                          {formatCurrency(product.price)}
                        </span>
                        {product.compareAtPrice && product.compareAtPrice > product.price && (
                          <span className="ml-2 text-sm text-gray-500 line-through">
                            {formatCurrency(product.compareAtPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="w-full px-4 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      Add to Cart
                    </button>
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
