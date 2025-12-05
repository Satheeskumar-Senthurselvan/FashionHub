'use client'

import { useState, useEffect, memo } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { useCartStore, formatCurrency, useAuthStore, api } from '@clothing-shop/utils'
import { ShoppingCart, Heart, Eye, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import ProductQuickView from './ProductQuickView'
import UrgencyIndicator from '@/components/marketing/UrgencyIndicator'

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

interface ProductCardProps {
  product: any
  index?: number
  variant?: 'grid' | 'list' | 'compact'
  showQuickView?: boolean
  showWishlist?: boolean
  className?: string
  reviewCount?: number
}

function ProductCard({
  product,
  index = 0,
  variant = 'grid',
  showQuickView = true,
  showWishlist = true,
  className = '',
  reviewCount = 0
}: ProductCardProps) {
  const [isClient, setIsClient] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState<any>(null)
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const { isAuthenticated } = useAuthStore()
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (isAuthenticated() && showWishlist) {
      checkWishlistStatus()
    }
  }, [isAuthenticated, showWishlist])

  const checkWishlistStatus = async () => {
    if (!product || !isAuthenticated()) return
    try {
      const response = await api.get('/users/wishlist')
      const wishlist = response.data || []
      const productId = product._id.toString()
      setIsInWishlist(
        wishlist.some(
          (item: any) =>
            (item._id && item._id.toString() === productId) ||
            (typeof item === 'string' && item === productId) ||
            item.toString() === productId
        )
      )
    } catch (error) {
      console.error('Error checking wishlist:', error)
    }
  }

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!isAuthenticated()) {
      toast.error('Please login to add items to wishlist')
      return
    }

    setWishlistLoading(true)
    try {
      if (isInWishlist) {
        await api.delete(`/users/wishlist/${product._id}`)
        setIsInWishlist(false)
        toast.success('Removed from wishlist')
      } else {
        await api.post(`/users/wishlist/${product._id}`)
        setIsInWishlist(true)
        toast.success('Added to wishlist')
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update wishlist')
    } finally {
      setWishlistLoading(false)
    }
  }

  const handleAddToCart = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    addItem({
      product,
      quantity: 1,
    })
    toast.success('Added to cart!')
  }

  // Calculate discount
  let finalPrice = product.price
  let hasActiveDiscount = false
  let discountPercentage = 0

  if (product.discount && 
      product.discount.percentage && 
      product.discount.percentage > 0) {
    discountPercentage = product.discount.percentage
    if (!isClient || isDiscountActive(product.discount) || product.discount.percentage > 0) {
      hasActiveDiscount = true
      finalPrice = (product.price * (100 - product.discount.percentage)) / 100
    }
  }

  // Fallback to compareAtPrice
  const compareAtPriceDiscount = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0

  if (variant === 'list') {
    return (
      <>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.05 }}
          className={`flex gap-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700 ${className}`}
        >
          <Link href={`/products/${product.slug || product._id}`} className="relative">
            <div className="relative w-32 aspect-[3/4] flex-shrink-0 bg-white dark:bg-gray-50 rounded flex items-center justify-center">
              <Image
                src={product.images[0]?.url || '/placeholder.jpg'}
                alt={product.name}
                fill
                sizes="128px"
                className="object-contain rounded p-1"
              />
              {/* Discount Badge */}
              {(hasActiveDiscount || compareAtPriceDiscount > 0) && (
                <div className="absolute top-1 left-1 z-10">
                  <div className="px-2 py-1 bg-red-500 text-white rounded text-xs font-bold shadow-lg">
                    {hasActiveDiscount ? `${discountPercentage}% OFF` : `${compareAtPriceDiscount}% OFF`}
                  </div>
                </div>
              )}
            </div>
          </Link>
          <div className="flex-1">
            <Link href={`/products/${product.slug || product._id}`}>
              <h3 className="text-base font-medium mb-2 hover:text-primary-600 transition-colors">
                {product.name}
              </h3>
            </Link>
            <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
              {product.shortDescription || product.description}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-primary-600 font-semibold text-lg">
                  {formatCurrency(finalPrice)}
                </span>
                {hasActiveDiscount && (
                  <span className="text-base text-gray-500 line-through">
                    {formatCurrency(product.price)}
                  </span>
                )}
                {!hasActiveDiscount && compareAtPriceDiscount > 0 && (
                  <span className="text-base text-gray-500 line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
              </div>
              <button
                onClick={handleAddToCart}
                className="px-4 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </motion.div>
        {showQuickView && (
          <ProductQuickView
            product={quickViewProduct}
            isOpen={!!quickViewProduct}
            onClose={() => setQuickViewProduct(null)}
          />
        )}
      </>
    )
  }

  // Grid and Compact variants
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        whileHover={variant === 'compact' ? { y: -5 } : undefined}
        className={`group relative bg-white dark:bg-gray-800 ${variant === 'compact' ? 'rounded-lg' : 'rounded-lg'} overflow-hidden hover:shadow-lg transition-all ${className}`}
      >
        <Link href={`/products/${product.slug || product._id}`}>
          <div className={`relative ${variant === 'compact' ? 'aspect-[3/4]' : 'aspect-[3/4]'} w-full overflow-hidden bg-white dark:bg-gray-50 flex items-center justify-center`}>
            <Image
              src={product.images[0]?.url || '/placeholder.jpg'}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-contain group-hover:scale-105 transition-transform duration-300"
            />
            {/* Top Left: Discount Badge or Stock Indicator */}
            <div className="absolute top-2 left-2 z-10 flex flex-col gap-1.5">
              {hasActiveDiscount ? (
                <div className="px-2 py-1 bg-red-500 text-white rounded text-xs font-semibold z-20">
                  {discountPercentage}% OFF
                </div>
              ) : compareAtPriceDiscount > 0 ? (
                <div className="px-2 py-1 bg-red-500 text-white rounded text-xs font-semibold z-20">
                  {compareAtPriceDiscount}% OFF
                </div>
              ) : product.stock !== undefined && product.stock < 10 && product.stock > 0 ? (
                <UrgencyIndicator stock={product.stock} />
              ) : null}
            </div>
            
            {/* Top Right: Eye and Heart Icons */}
            {(showQuickView || showWishlist) && (
              <div className="absolute top-2 right-2 z-10 flex gap-2">
                {showQuickView && (
                  <button
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setQuickViewProduct(product)
                    }}
                    className="p-2 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors opacity-0 group-hover:opacity-100 shadow-lg"
                    title="Quick View"
                  >
                    <Eye size={18} />
                  </button>
                )}
                {showWishlist && (
                  <button
                    onClick={handleWishlistToggle}
                    disabled={wishlistLoading}
                    className={`p-2 rounded-full transition-colors shadow-lg opacity-0 group-hover:opacity-100 ${
                      isInWishlist
                        ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                        : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                    title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                  >
                    <Heart size={18} className={isInWishlist ? 'fill-current' : ''} />
                  </button>
                )}
              </div>
            )}
          </div>
        </Link>
        <div className={variant === 'compact' ? 'p-4' : 'p-3'}>
          {variant === 'grid' ? (
            <>
              {/* Product Name - Centered */}
              <Link href={`/products/${product.slug || product._id}`}>
                <h3 className="font-medium text-sm mb-2 text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2 text-center">
                  {product.name}
                </h3>
              </Link>
              
              {/* Price - Centered on One Line (No discount % on product page) */}
              <div className="flex items-center justify-center gap-2 flex-wrap mb-2">
                <>
                  {/* Regular Price */}
                  <span className="text-xs text-gray-500 dark:text-gray-400 line-through">
                    {formatCurrency(hasActiveDiscount ? product.price : (product.compareAtPrice || product.price))}
                  </span>
                  
                  {/* Sale Price */}
                  <span className="text-base font-semibold text-primary-600 dark:text-primary-400">
                    {formatCurrency(finalPrice)}
                  </span>
                </>
              </div>
              
              {/* Reviews - Centered */}
              <div className="flex items-center justify-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                ))}
                <span className="text-xs text-gray-600 dark:text-gray-400 ml-1">
                  {reviewCount || 0} {reviewCount === 1 ? 'review' : 'reviews'}
                </span>
              </div>
            </>
          ) : (
            <>
          <Link href={`/products/${product.slug || product._id}`}>
            <h3 className={`${variant === 'compact' ? 'font-semibold text-base' : 'font-medium text-sm'} mb-1.5 hover:text-primary-600 transition-colors ${variant === 'compact' ? 'line-clamp-2' : 'line-clamp-2'}`}>
              {product.name}
            </h3>
          </Link>
          {variant === 'compact' && (
            <div className="flex items-center gap-1 mb-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
          )}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className={`text-primary-600 font-semibold ${variant === 'compact' ? 'text-lg' : 'text-base'}`}>
                  {formatCurrency(finalPrice)}
                </span>
                {/* Only show discount details for compact variant, not for grid variant */}
                {variant === 'compact' && hasActiveDiscount && (
                  <>
                    <span className="text-sm text-gray-500 line-through">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded">
                      {discountPercentage}% OFF
                    </span>
                  </>
                )}
                {variant === 'compact' && !hasActiveDiscount && compareAtPriceDiscount > 0 && (
                  <span className="text-sm text-gray-500 line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
              </div>
            </div>
          </div>
          {variant === 'compact' && (
            <button
              onClick={handleAddToCart}
              className="w-full mt-4 px-4 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-5 h-5" />
              Add to Cart
            </button>
              )}
            </>
          )}
        </div>
      </motion.div>
      {showQuickView && (
        <ProductQuickView
          product={quickViewProduct}
          isOpen={!!quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </>
  )
}

// Memoize component to prevent unnecessary re-renders
export default memo(ProductCard, (prevProps, nextProps) => {
  // Only re-render if these props change
  return (
    prevProps.product._id === nextProps.product._id &&
    prevProps.product.price === nextProps.product.price &&
    prevProps.product.discount === nextProps.product.discount &&
    prevProps.reviewCount === nextProps.reviewCount &&
    prevProps.variant === nextProps.variant
  )
})

