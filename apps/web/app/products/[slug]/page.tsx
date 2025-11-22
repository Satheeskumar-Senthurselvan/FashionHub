'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useCartStore, formatCurrency, useAuthStore } from '@clothing-shop/utils'
import { ShoppingCart, Heart, Share2, Star } from 'lucide-react'
import { api } from '@clothing-shop/utils'
import toast from 'react-hot-toast'
import { LoadingSpinner } from '@clothing-shop/ui'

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
  const [relatedProducts, setRelatedProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)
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
      setReviews(response.data || [])
    } catch (error) {
      console.error('Error fetching reviews:', error)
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
    if (!product) return
    addItem({
      product,
      quantity,
      size: selectedSize,
      color: selectedColor,
    })
    toast.success('Added to cart!')
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product?.name,
          text: product?.description,
          url: window.location.href,
        })
      } catch (error) {
        // User cancelled or error occurred
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      toast.success('Link copied to clipboard!')
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingSpinner fullScreen={false} text="Loading product..." />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Product Not Found</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          The product you're looking for doesn't exist or has been removed.
        </p>
        <Link href="/products" className="btn-primary inline-block">
          Browse All Products
        </Link>
      </div>
    )
  }

  const sizes = [...new Set(product.variants?.map((v: any) => v.size).filter(Boolean) || [])]
  const colors = [...new Set(product.variants?.map((v: any) => v.color).filter(Boolean) || [])]

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid md:grid-cols-2 gap-8 mb-16"
      >
        {/* Product Images */}
        <div>
          <div className="relative h-96 mb-4 rounded-lg overflow-hidden">
            <Image
              src={product.images[selectedImage]?.url || '/placeholder.jpg'}
              alt={product.name}
              fill
              className="object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((image: any, index: number) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative h-24 rounded-lg overflow-hidden border-2 ${
                    selectedImage === index ? 'border-primary-600' : 'border-transparent'
                  }`}
                >
                  <Image
                    src={image.url}
                    alt={`${product.name} ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-3xl font-bold text-primary-600">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-xl text-gray-500 line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {product.description}
          </p>

          {/* Size Selection */}
          {sizes.length > 0 && (
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Size</label>
              <div className="flex gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 border rounded-lg ${
                      selectedSize === size
                        ? 'border-primary-600 bg-primary-50 dark:bg-primary-900'
                        : 'border-gray-300 dark:border-gray-600'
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
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Color</label>
              <div className="flex gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 border rounded-lg ${
                      selectedColor === color
                        ? 'border-primary-600 bg-primary-50 dark:bg-primary-900'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Quantity</label>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-4 py-2 border rounded-lg"
              >
                -
              </button>
              <span className="text-lg font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-4 py-2 border rounded-lg"
              >
                +
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 mb-6">
            <button onClick={handleAddToCart} className="flex-1 btn-primary flex items-center justify-center gap-2">
              <ShoppingCart size={20} />
              Add to Cart
            </button>
            <button
              onClick={handleWishlistToggle}
              disabled={wishlistLoading}
              className={`p-3 border rounded-lg transition-colors ${
                isInWishlist
                  ? 'bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-800 text-red-600 dark:text-red-400'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
              title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart size={20} className={isInWishlist ? 'fill-current' : ''} />
            </button>
            <button
              onClick={handleShare}
              className="p-3 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              title="Share product"
            >
              <Share2 size={20} />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Reviews Section */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold mb-6">Reviews</h2>
        {reviews.length > 0 ? (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review._id} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <div className="flex items-center gap-2 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < review.rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                  <span className="ml-2 font-semibold">{review.user?.name}</span>
                </div>
                {review.title && <h3 className="font-semibold mb-2">{review.title}</h3>}
                <p className="text-gray-600 dark:text-gray-400">{review.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No reviews yet</p>
        )}
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-6">Related Products</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {relatedProducts.map((relatedProduct) => (
              <div key={relatedProduct._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
                <a href={`/products/${relatedProduct.slug || relatedProduct._id}`}>
                  <div className="relative h-48">
                    <Image
                      src={relatedProduct.images[0]?.url || '/placeholder.jpg'}
                      alt={relatedProduct.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                </a>
                <div className="p-4">
                  <a href={`/products/${relatedProduct.slug || relatedProduct._id}`}>
                    <h3 className="font-semibold mb-2">{relatedProduct.name}</h3>
                  </a>
                  <span className="text-primary-600 font-bold">
                    ${relatedProduct.price.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

