'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ShoppingCart, Heart, Star, Plus, Minus } from 'lucide-react'
import { useCartStore, formatCurrency, useAuthStore, api } from '@clothing-shop/utils'
import toast from 'react-hot-toast'

// Helper function to check if discount is active (client-side only)
function isDiscountActive(discount: any): boolean {
  if (!discount?.isActive || !discount?.percentage || discount.percentage <= 0) {
    return false
  }
  
  // Only check dates on client side to avoid hydration mismatch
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

interface ProductQuickViewProps {
  product: any
  isOpen: boolean
  onClose: () => void
}

export default function ProductQuickView({ product, isOpen, onClose }: ProductQuickViewProps) {
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const { isAuthenticated } = useAuthStore()
  const addItem = useCartStore((state) => state.addItem)

  // Ensure we're on client side to avoid hydration mismatch
  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (product && isAuthenticated()) {
      checkWishlistStatus()
    }
  }, [product, isAuthenticated])

  useEffect(() => {
    if (product?.variants && product.variants.length > 0) {
      setSelectedSize(product.variants[0].size || '')
      setSelectedColor(product.variants[0].color || '')
    }
  }, [product])

  const checkWishlistStatus = async () => {
    try {
      const response = await api.get('/users/wishlist')
      const wishlist = response.data || []
      const isInList = wishlist.some((item: any) => 
        item._id === product._id || item.toString() === product._id
      )
      setIsInWishlist(isInList)
    } catch (error) {
      console.error('Error checking wishlist:', error)
    }
  }

  const toggleWishlist = async () => {
    if (!isAuthenticated()) {
      toast.error('Please login to add to wishlist')
      return
    }

    setWishlistLoading(true)
    try {
      if (isInWishlist) {
        await api.delete(`/users/wishlist/${product._id}`)
        setIsInWishlist(false)
        toast.success('Removed from wishlist')
      } else {
        await api.post('/users/wishlist', { productId: product._id })
        setIsInWishlist(true)
        toast.success('Added to wishlist')
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update wishlist')
    } finally {
      setWishlistLoading(false)
    }
  }

  const handleAddToCart = () => {
    const variant = product.variants?.find((v: any) => 
      v.size === selectedSize && v.color === selectedColor
    )

    if (product.variants && product.variants.length > 0 && !variant) {
      toast.error('Please select size and color')
      return
    }

    addItem({
      product: product._id,
      name: product.name,
      price: variant?.price || product.price,
      image: product.images[0]?.url || '/placeholder.jpg',
      size: selectedSize,
      color: selectedColor,
      quantity,
    })

    toast.success('Added to cart!')
    onClose()
  }

  const availableSizes = product?.variants 
    ? [...new Set(product.variants.map((v: any) => v.size).filter(Boolean))]
    : []
  const availableColors = product?.variants
    ? [...new Set(product.variants.map((v: any) => v.color).filter(Boolean))]
    : []

  if (!isOpen || !product) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black bg-opacity-50"
        />
        
        <div className="flex min-h-screen items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <X size={20} />
            </button>

            <div className="grid md:grid-cols-2 gap-8 p-6">
              {/* Images */}
              <div className="space-y-4">
                <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                  <Image
                    src={product.images[selectedImage]?.url || '/placeholder.jpg'}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 400px"
                    className="object-cover"
                  />
                </div>
                {product.images && product.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto">
                    {product.images.map((img: any, index: number) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border-2 ${
                          selectedImage === index
                            ? 'border-primary-600'
                            : 'border-transparent'
                        }`}
                      >
                        <Image
                          src={img.url || '/placeholder.jpg'}
                          alt={`${product.name} ${index + 1}`}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {product.name}
                  </h2>
                  <div className="flex items-center gap-4 mb-4 flex-wrap">
                    {(() => {
                      if (!isClient) {
                        // During SSR, just show the price
                        return (
                          <span className="text-3xl font-bold text-primary-600">
                            {formatCurrency(product.price)}
                          </span>
                        )
                      }
                      
                      let finalPrice = product.price
                      let hasActiveDiscount = false
                      
                      if (isDiscountActive(product.discount)) {
                        hasActiveDiscount = true
                        finalPrice = (product.price * (100 - product.discount.percentage)) / 100
                      }
                      
                      return (
                        <>
                          <span className="text-3xl font-bold text-primary-600">
                            {formatCurrency(finalPrice)}
                          </span>
                          {hasActiveDiscount && (
                            <>
                              <span className="text-lg text-gray-500 line-through">
                                {formatCurrency(product.price)}
                              </span>
                              <span className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm font-bold">
                                {product.discount.percentage}% OFF
                              </span>
                              <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm font-semibold rounded-full">
                                Save {formatCurrency(product.price - finalPrice)}
                              </span>
                            </>
                          )}
                          {!hasActiveDiscount && product.compareAtPrice && (
                            <span className="text-lg text-gray-500 line-through">
                              {formatCurrency(product.compareAtPrice)}
                            </span>
                          )}
                        </>
                      )
                    })()}
                  </div>
                  {product.shortDescription && (
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      {product.shortDescription}
                    </p>
                  )}
                </div>

                {/* Size Selection */}
                {availableSizes.length > 0 && (
                  <div>
                    <label className="block text-sm font-semibold mb-2">Size</label>
                    <div className="flex flex-wrap gap-2">
                      {availableSizes.map((size: string) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`px-4 py-2 rounded-lg border-2 transition-all ${
                            selectedSize === size
                              ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30 text-primary-600'
                              : 'border-gray-300 dark:border-gray-700 hover:border-primary-400'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Color Selection */}
                {availableColors.length > 0 && (
                  <div>
                    <label className="block text-sm font-semibold mb-2">Color</label>
                    <div className="flex flex-wrap gap-2">
                      {availableColors.map((color: string) => (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          className={`px-4 py-2 rounded-lg border-2 transition-all ${
                            selectedColor === color
                              ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30 text-primary-600'
                              : 'border-gray-300 dark:border-gray-700 hover:border-primary-400'
                          }`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity */}
                <div>
                  <label className="block text-sm font-semibold mb-2">Quantity</label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-12 text-center font-semibold">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={20} />
                    Add to Cart
                  </button>
                  <button
                    onClick={toggleWishlist}
                    disabled={wishlistLoading}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      isInWishlist
                        ? 'border-red-500 bg-red-50 dark:bg-red-900/30 text-red-600'
                        : 'border-gray-300 dark:border-gray-700 hover:border-red-400'
                    }`}
                  >
                    <Heart size={20} className={isInWishlist ? 'fill-current' : ''} />
                  </button>
                </div>

                <Link
                  href={`/products/${product.slug || product._id}`}
                  onClick={onClose}
                  className="block text-center text-primary-600 hover:text-primary-700 font-semibold"
                >
                  View Full Details →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  )
}

