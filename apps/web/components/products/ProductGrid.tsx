'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useCartStore, formatCurrency, useAuthStore, api } from '@clothing-shop/utils'
import { ShoppingCart, Grid, List, Heart, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import { ProductGridSkeleton } from '@clothing-shop/ui'
import ProductQuickView from './ProductQuickView'

interface ProductGridProps {
  products: any[]
  loading: boolean
}

export default function ProductGrid({ products, loading }: ProductGridProps) {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [wishlistItems, setWishlistItems] = useState<Set<string>>(new Set())
  const [wishlistLoading, setWishlistLoading] = useState<Set<string>>(new Set())
  const [quickViewProduct, setQuickViewProduct] = useState<any>(null)
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    if (isAuthenticated()) {
      fetchWishlist()
    }
  }, [isAuthenticated])

  const fetchWishlist = async () => {
    try {
      const response = await api.get('/users/wishlist')
      const wishlist = response.data || []
      const wishlistIds = new Set(
        wishlist.map((item: any) => {
          if (item._id) return item._id.toString()
          if (typeof item === 'string') return item
          return item.toString()
        })
      )
      setWishlistItems(wishlistIds)
    } catch (error) {
      console.error('Error fetching wishlist:', error)
    }
  }

  const handleAddToCart = (product: any) => {
    addItem({
      product,
      quantity: 1,
    })
    toast.success('Added to cart!')
  }

  const handleWishlistToggle = async (product: any, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!isAuthenticated()) {
      toast.error('Please login to add items to wishlist')
      router.push('/login')
      return
    }

    const productId = product._id.toString()
    setWishlistLoading(prev => new Set(prev).add(productId))

    try {
      const isInWishlist = wishlistItems.has(productId)
      if (isInWishlist) {
        await api.delete(`/users/wishlist/${productId}`)
        setWishlistItems(prev => {
          const newSet = new Set(prev)
          newSet.delete(productId)
          return newSet
        })
        toast.success('Removed from wishlist')
      } else {
        await api.post(`/users/wishlist/${productId}`)
        setWishlistItems(prev => new Set(prev).add(productId))
        toast.success('Added to wishlist')
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update wishlist')
    } finally {
      setWishlistLoading(prev => {
        const newSet = new Set(prev)
        newSet.delete(productId)
        return newSet
      })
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product, index) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group relative bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700"
            >
              <Link href={`/products/${product.slug || product._id}`}>
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src={product.images[0]?.url || '/placeholder.jpg'}
                    alt={product.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-2 right-2 flex gap-2">
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setQuickViewProduct(product)
                      }}
                      className="p-2 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors opacity-0 group-hover:opacity-100"
                      title="Quick View"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={(e) => handleWishlistToggle(product, e)}
                      disabled={wishlistLoading.has(product._id)}
                      className={`p-2 rounded-full transition-colors ${
                        wishlistItems.has(product._id)
                          ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                          : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                      } opacity-0 group-hover:opacity-100`}
                      title={wishlistItems.has(product._id) ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      <Heart size={18} className={wishlistItems.has(product._id) ? 'fill-current' : ''} />
                    </button>
                  </div>
                </div>
              </Link>
              <div className="p-4">
                <Link href={`/products/${product.slug || product._id}`}>
                  <h3 className="font-semibold mb-2 hover:text-primary-600 transition-colors">
                    {product.name}
                  </h3>
                </Link>
                <div className="flex items-center justify-between">
                  <span className="text-primary-600 font-bold">
                    {formatCurrency(product.price)}
                  </span>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    <ShoppingCart size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {products.map((product, index) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex gap-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700"
            >
              <Link href={`/products/${product.slug || product._id}`} className="relative">
                <div className="relative w-32 h-32 flex-shrink-0">
                  <Image
                    src={product.images[0]?.url || '/placeholder.jpg'}
                    alt={product.name}
                    fill
                    className="object-cover rounded"
                  />
                  <button
                    onClick={(e) => handleWishlistToggle(product, e)}
                    disabled={wishlistLoading.has(product._id)}
                    className={`absolute top-2 right-2 p-1.5 rounded-full transition-colors ${
                      wishlistItems.has(product._id)
                        ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                        : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                    title={wishlistItems.has(product._id) ? 'Remove from wishlist' : 'Add to wishlist'}
                  >
                    <Heart size={16} className={wishlistItems.has(product._id) ? 'fill-current' : ''} />
                  </button>
                </div>
              </Link>
              <div className="flex-1">
                <Link href={`/products/${product.slug || product._id}`}>
                  <h3 className="text-xl font-semibold mb-2 hover:text-primary-600 transition-colors">
                    {product.name}
                  </h3>
                </Link>
                <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                  {product.shortDescription || product.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-primary-600 font-bold text-xl">
                    {formatCurrency(product.price)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => handleWishlistToggle(product, e)}
                      disabled={wishlistLoading.has(product._id)}
                      className={`p-2 border rounded-lg transition-colors ${
                        wishlistItems.has(product._id)
                          ? 'border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20'
                          : 'border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                      title={wishlistItems.has(product._id) ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      <Heart size={18} className={wishlistItems.has(product._id) ? 'fill-current' : ''} />
                    </button>
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="px-4 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <ProductQuickView
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  )
}

