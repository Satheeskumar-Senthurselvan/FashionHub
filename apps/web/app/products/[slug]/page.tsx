'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useCartStore, formatCurrency, useAuthStore } from '@clothing-shop/utils'
import { ShoppingCart, Heart, Share2, Star, ZoomIn, ArrowLeft, Check, Minus, Plus, Package, Truck, Shield, RotateCcw } from 'lucide-react'
import { api } from '@clothing-shop/utils'
import toast from 'react-hot-toast'
import { LoadingSpinner, LoadingButton, SkeletonLoader } from '@clothing-shop/ui'
import ImageLightbox from '@/components/products/ImageLightbox'
import SocialShare from '@/components/products/SocialShare'
import RecentlyViewed, { addToRecentlyViewed } from '@/components/products/RecentlyViewed'
import UrgencyIndicator from '@/components/marketing/UrgencyIndicator'
import QuickCheckout from '@/components/marketing/QuickCheckout'
import ProductRecommendations from '@/components/marketing/ProductRecommendations'
import ProductBadges from '@/components/marketing/ProductBadges'
import CrossSellProducts from '@/components/marketing/CrossSellProducts'
import ProductCard from '@/components/products/ProductCard'
import { analytics } from '@/lib/analytics'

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

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string
  const { isAuthenticated } = useAuthStore()
  const [product, setProduct] = useState<any>(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [reviews, setReviews] = useState<any[]>([])
  const [isClient, setIsClient] = useState(false)

  // Ensure we're on client side to avoid hydration mismatch
  useEffect(() => {
    setIsClient(true)
  }, [])
  const [relatedProducts, setRelatedProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: '',
    comment: '',
  })
  const [submittingReview, setSubmittingReview] = useState(false)
  const [userHasReviewed, setUserHasReviewed] = useState(false)
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    if (slug) {
      fetchProduct()
    }
  }, [slug])

  useEffect(() => {
    if (product && isAuthenticated()) {
      checkWishlistStatus()
    }
  }, [product, isAuthenticated])

  const fetchProduct = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.get(`/products/slug/${slug}`)
      setProduct(response.data)
      if (response.data.variants && response.data.variants.length > 0) {
        setSelectedSize(response.data.variants[0].size || '')
        setSelectedColor(response.data.variants[0].color || '')
      }
      fetchRelatedProducts(response.data.category)
      fetchReviews(response.data._id)
      // Add to recently viewed
      addToRecentlyViewed(response.data)
    } catch (error: any) {
      console.error('Error fetching product:', error)
      setError('Product not found')
      toast.error('Product not found')
    } finally {
      setLoading(false)
    }
  }

  const fetchReviews = async (productId: string) => {
    try {
      const response = await api.get(`/reviews/product/${productId}`)
      const reviewsData = response.data || []
      setReviews(reviewsData)
      
      // Check if current user has already reviewed
      if (isAuthenticated()) {
        try {
          const userResponse = await api.get('/auth/me')
          const currentUserId = userResponse.data?._id || userResponse.data?.id
          if (currentUserId) {
            const hasReviewed = reviewsData.some((review: any) => {
              const reviewUserId = review.user?._id || review.user
              return reviewUserId && reviewUserId.toString() === currentUserId.toString()
            })
            setUserHasReviewed(hasReviewed)
          }
        } catch (error) {
          // User not authenticated or error fetching user
          setUserHasReviewed(false)
        }
      } else {
        setUserHasReviewed(false)
      }
    } catch (error) {
      console.error('Error fetching reviews:', error)
    }
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!isAuthenticated()) {
      toast.error('Please login to submit a review')
      router.push('/login')
      return
    }

    if (!product) return

    if (!reviewForm.comment.trim()) {
      toast.error('Please enter a review comment')
      return
    }

    setSubmittingReview(true)
    try {
      await api.post('/reviews', {
        product: product._id,
        rating: reviewForm.rating,
        title: reviewForm.title.trim(),
        comment: reviewForm.comment.trim(),
      })
      
      toast.success('Review submitted successfully! It will be visible after approval.')
      setReviewForm({ rating: 5, title: '', comment: '' })
      setShowReviewForm(false)
      setUserHasReviewed(true)
      // Refresh reviews
      fetchReviews(product._id)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit review')
    } finally {
      setSubmittingReview(false)
    }
  }

  const fetchRelatedProducts = async (categoryId: string) => {
    try {
      const response = await api.get(`/products?category=${categoryId}&limit=4`)
      setRelatedProducts(response.data.products || [])
    } catch (error) {
      console.error('Error fetching related products:', error)
    }
  }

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

  const handleWishlistToggle = async () => {
    if (!isAuthenticated()) {
      toast.error('Please login to add items to wishlist')
      router.push('/login')
      return
    }

    if (!product) return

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

  const handleAddToCart = () => {
    // Track add to cart
    analytics.addToCart(product._id, product.name, product.price, quantity)
    if (!product) return
    addItem({
      product,
      quantity,
      size: selectedSize,
      color: selectedColor,
    })
    toast.success('Added to cart!')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="animate-pulse">
              <div className="bg-gray-200 dark:bg-gray-700 h-96 rounded-2xl mb-4" />
              <div className="grid grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-gray-200 dark:bg-gray-700 h-24 rounded-lg" />
                ))}
              </div>
            </div>
            <div className="space-y-6 animate-pulse">
              <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-3/4" />
              <div className="bg-gray-200 dark:bg-gray-700 h-8 rounded w-1/3" />
              <div className="space-y-2">
                <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-full" />
                <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-5/6" />
                <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-4/6" />
              </div>
              <div className="bg-gray-200 dark:bg-gray-700 h-12 rounded w-full" />
              <div className="bg-gray-200 dark:bg-gray-700 h-12 rounded w-full" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-purple-600 text-white">
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute inset-0">
            <div className="absolute top-20 left-10 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob" />
            <div className="absolute top-40 right-10 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000" />
          </div>
          <div className="relative container mx-auto px-4 py-20 md:py-24">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center max-w-2xl mx-auto"
            >
              <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-6">
                <Package className="w-12 h-12" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">Product Not Found</h1>
              <p className="text-xl text-white/90 mb-8">
                The product you&apos;re looking for doesn&apos;t exist or has been removed.
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-lg font-semibold hover:bg-white/30 transition-all shadow-lg"
              >
                <ArrowLeft className="w-5 h-5" />
                Browse All Products
              </Link>
            </motion.div>
          </div>
        </section>
      </div>
    )
  }

  const sizes = Array.from(new Set(product.variants?.map((v: any) => v.size).filter(Boolean) || [])) as string[]
  const colors = Array.from(new Set(product.variants?.map((v: any) => v.color).filter(Boolean) || [])) as string[]
  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length 
    : 0

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Breadcrumb */}
      <div className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400">Home</Link>
            <span>/</span>
            <Link href="/products" className="hover:text-primary-600 dark:hover:text-primary-400">Products</Link>
            <span>/</span>
            <span className="text-gray-900 dark:text-white">{product.name}</span>
          </div>
        </div>
      </div>

      {/* Product Section */}
      <div className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid md:grid-cols-2 gap-12 mb-16"
        >
          {/* Product Images */}
          <div>
            <div className="relative aspect-[3/4] w-full mb-6 rounded-2xl overflow-hidden bg-white dark:bg-gray-50 group cursor-pointer shadow-lg flex items-center justify-center">
              <Image
                src={product.images[selectedImage]?.url || '/placeholder.jpg'}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 768px) 100vw, (max-width: 1024px) 50vw, 800px"
                className="object-contain p-4 sm:p-6"
                onClick={() => {
                  setLightboxIndex(selectedImage)
                  setLightboxOpen(true)
                }}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                <ZoomIn className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={40} />
              </div>
              {product.discount && 
               product.discount.percentage && 
               product.discount.percentage > 0 && (
                <div className="absolute top-6 left-6 z-20">
                  <span className="px-4 py-2 bg-red-500 text-white text-sm font-bold rounded-full shadow-lg">
                    {product.discount.percentage}% OFF
                  </span>
                </div>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((image: any, index: number) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`relative h-24 rounded-xl overflow-hidden border-2 transition-all bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-1 ${
                      selectedImage === index 
                        ? 'border-primary-600 ring-2 ring-primary-200 dark:ring-primary-800' 
                        : 'border-gray-200 dark:border-gray-700 hover:border-primary-400'
                    }`}
                  >
                    <Image
                      src={image.url}
                      alt={`${product.name} ${index + 1}`}
                      fill
                      sizes="96px"
                      className="object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <ProductBadges
                productId={product._id}
                productPrice={product.price}
                compareAtPrice={product.compareAtPrice}
                stock={product.stock}
                productDiscount={product.discount}
              />
              <h1 className="text-3xl md:text-4xl font-semibold mb-3 text-gray-900 dark:text-white">
                {product.name}
              </h1>
              {reviews.length > 0 && (
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.round(averageRating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                    {averageRating.toFixed(1)}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-baseline gap-4 flex-wrap">
              {(() => {
                // Calculate final price with discount
                let finalPrice = product.price
                let hasActiveDiscount = false
                let discountPercentage = 0
                
                // Check if product has discount
                if (product.discount && 
                    product.discount.percentage && 
                    product.discount.percentage > 0) {
                  discountPercentage = product.discount.percentage
                  
                  // On client, validate dates if they exist; otherwise show if percentage exists
                  // On server, show if percentage exists
                  if (!isClient) {
                    hasActiveDiscount = true
                    finalPrice = (product.price * (100 - product.discount.percentage)) / 100
                  } else {
                    // Client side: check date validity, but also show if percentage exists (for debugging)
                    if (isDiscountActive(product.discount) || product.discount.percentage > 0) {
                      hasActiveDiscount = true
                      finalPrice = (product.price * (100 - product.discount.percentage)) / 100
                    }
                  }
                }
                
                if (!isClient) {
                  // During SSR, show price and discount if available
                  if (hasActiveDiscount) {
                    return (
                      <>
                        <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                          {formatCurrency((product.price * (100 - discountPercentage)) / 100)}
                        </span>
                        <span className="text-xl text-gray-500 line-through">
                          {formatCurrency(product.price)}
                        </span>
                        <span className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm font-bold">
                          {discountPercentage}% OFF
                        </span>
                      </>
                    )
                  }
                  return (
                    <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                      {formatCurrency(product.price)}
                    </span>
                  )
                }
                
                return (
                  <>
                    <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                      {formatCurrency(finalPrice)}
                    </span>
                    {hasActiveDiscount && (
                      <>
                        <span className="text-xl text-gray-500 line-through">
                          {formatCurrency(product.price)}
                        </span>
                        <span className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm font-bold">
                          {product.discount.percentage}% OFF
                        </span>
                        <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-semibold rounded-full">
                          Save Rs. {formatCurrency(product.price - finalPrice, false)}
                        </span>
                      </>
                    )}
                  </>
                )
              })()}
            </div>

            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              {product.description}
            </p>

            {/* Size Selection */}
            {sizes.length > 0 && (
              <div>
                <label className="block text-sm font-semibold mb-3 text-gray-900 dark:text-white">
                  Size <span className="text-gray-500">({selectedSize || 'Select size'})</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                        selectedSize === size
                          ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 shadow-md'
                          : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Selection */}
            {colors.length > 0 && (
              <div>
                <label className="block text-sm font-semibold mb-3 text-gray-900 dark:text-white">
                  Color <span className="text-gray-500">({selectedColor || 'Select color'})</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                        selectedColor === color
                          ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 shadow-md'
                          : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 text-gray-700 dark:text-gray-300'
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
              <label className="block text-sm font-semibold mb-3 text-gray-900 dark:text-white">Quantity</label>
              <div className="flex items-center gap-3 w-fit">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 border-2 border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-semibold"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-xl font-bold w-10 text-center text-gray-900 dark:text-white">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 border-2 border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-semibold"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Urgency Indicator */}
            {product.stock !== undefined && (
              <div className="flex items-center gap-2">
                <UrgencyIndicator 
                  stock={product.stock}
                  discount={product.compareAtPrice && product.compareAtPrice > product.price 
                    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
                    : undefined
                  }
                />
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleAddToCart} 
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex items-center justify-center gap-2 text-sm"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>
                <button
                  onClick={handleWishlistToggle}
                  disabled={wishlistLoading}
                  className={`w-11 h-11 border-2 rounded-lg transition-all flex items-center justify-center flex-shrink-0 ${
                    isInWishlist
                      ? 'bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-800 text-red-600 dark:text-red-400'
                      : 'border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                  }`}
                  title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart size={20} className={isInWishlist ? 'fill-current' : ''} />
                </button>
                <div className="w-11 h-11 border-2 border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex-shrink-0">
                  <SocialShare product={product} />
                </div>
              </div>
              
              {/* Quick Checkout */}
              <QuickCheckout 
                product={product}
                quantity={quantity}
                size={selectedSize}
                color={selectedColor}
              />
            </div>

            {/* Product Features */}
            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
              <Link href="/shipping" className="flex items-center gap-3 hover:opacity-80 transition-opacity group">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center group-hover:bg-green-200 dark:group-hover:bg-green-900/50 transition-colors">
                  <Truck className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">Free Shipping</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">On orders over Rs. 5,000</div>
                </div>
              </Link>
              <Link href="/returns" className="flex items-center gap-3 hover:opacity-80 transition-opacity group">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50 transition-colors">
                  <RotateCcw className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">Easy Returns</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">30-day return policy</div>
                </div>
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                  <Shield className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">Secure Payment</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">100% secure</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                  <Package className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">Quality Guaranteed</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Premium quality</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Reviews Section */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2 text-gray-900 dark:text-white">Customer Reviews</h2>
              {reviews.length > 0 && (
                <p className="text-gray-600 dark:text-gray-400">
                  {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'} • Average: {averageRating.toFixed(1)}/5
                </p>
              )}
            </div>
            {isAuthenticated() && !userHasReviewed && !showReviewForm && (
              <button
                onClick={() => setShowReviewForm(true)}
                className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Write a Review
              </button>
            )}
          </div>

          {/* Review Submission Form */}
          {showReviewForm && isAuthenticated() && !userHasReviewed && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 mb-8"
            >
              <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Write a Review</h3>
              <form onSubmit={handleReviewSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold mb-3 text-gray-900 dark:text-white">Rating *</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setReviewForm({ ...reviewForm, rating })}
                        className={`p-3 rounded-lg transition-all ${
                          reviewForm.rating >= rating
                            ? 'text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20'
                            : 'text-gray-300 hover:text-yellow-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <Star
                          size={32}
                          className={reviewForm.rating >= rating ? 'fill-current' : ''}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-900 dark:text-white">Review Title (Optional)</label>
                  <input
                    type="text"
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Summarize your review"
                    maxLength={100}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-900 dark:text-white">Your Review *</label>
                  <textarea
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                    rows={4}
                    placeholder="Share your experience with this product..."
                    required
                    maxLength={1000}
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    {reviewForm.comment.length}/1000 characters
                  </p>
                </div>
                <div className="flex gap-3">
                  <LoadingButton
                    type="submit"
                    isLoading={submittingReview}
                    className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-all"
                  >
                    Submit Review
                  </LoadingButton>
                  <button
                    type="button"
                    onClick={() => {
                      setShowReviewForm(false)
                      setReviewForm({ rating: 5, title: '', comment: '' })
                    }}
                    className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* Average Rating Summary */}
          {reviews.length > 0 && (
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 mb-8">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                <div className="text-center">
                  <div className="text-5xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                    {averageRating.toFixed(1)}
                  </div>
                  <div className="flex items-center gap-1 mb-2 justify-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-6 h-6 ${
                          i < Math.round(averageRating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                  </p>
                </div>
                <div className="flex-1 space-y-3 w-full">
                  {[5, 4, 3, 2, 1].map((rating) => {
                    const count = reviews.filter((r: any) => r.rating === rating).length
                    const percentage = (count / reviews.length) * 100
                    return (
                      <div key={rating} className="flex items-center gap-4">
                        <span className="text-sm font-semibold w-16 text-gray-900 dark:text-white">{rating} star</span>
                        <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                          <div
                            className="bg-yellow-400 h-3 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-600 dark:text-gray-400 w-12 text-right">{count}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Reviews List */}
          {reviews.length > 0 ? (
            <div className="space-y-6">
              {reviews.map((review) => (
                <motion.div
                  key={review._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                        {(review.user?.name || 'A')[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {review.user?.name || 'Anonymous'}
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {review.title && (
                    <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-white">{review.title}</h3>
                  )}
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{review.comment}</p>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
              <p className="text-gray-500 dark:text-gray-400 mb-4">No reviews yet</p>
              {!isAuthenticated() && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <button
                    onClick={() => router.push('/login')}
                    className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-semibold"
                  >
                    Login
                  </button>
                  {' '}to be the first to review this product
                </p>
              )}
            </div>
          )}
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                <Package className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Related Products</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">You might also like</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct, index) => (
                <ProductCard
                  key={relatedProduct._id}
                  product={relatedProduct}
                  index={index}
                  variant="compact"
                  showQuickView={true}
                  showWishlist={true}
                />
              ))}
            </div>
          </div>
        )}

        {/* Cross-Sell Products */}
        <CrossSellProducts
          currentProductId={product._id}
          currentCategoryId={product.category?._id || product.category}
        />

        {/* Product Recommendations */}
        <ProductRecommendations 
          currentProductId={product._id}
          categoryId={product.category?._id || product.category}
        />

        {/* Recently Viewed */}
        <RecentlyViewed />
      </div>

      {/* Image Lightbox */}
      {product.images && product.images.length > 0 && (
        <ImageLightbox
          images={product.images}
          isOpen={lightboxOpen}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  )
}
