'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useCartStore } from '@clothing-shop/utils'
import ProductGrid from '@/components/products/ProductGrid'
import ProductFilters from '@/components/products/ProductFilters'
import { ProductGridSkeleton } from '@clothing-shop/ui'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { 
  Grid3x3, 
  Filter, 
  Sparkles,
  ShoppingBag,
  TrendingUp,
  Tag
} from 'lucide-react'

export default function ProductsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const setDiscountCode = useCartStore((state) => state.setDiscountCode)
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    minPrice: '',
    maxPrice: '',
    sort: 'createdAt',
    order: 'desc',
  })
  
  // Handle flash sale discount code from URL
  useEffect(() => {
    const promoCode = searchParams.get('promo')
    const flashSaleId = searchParams.get('flash_sale')
    
    if (promoCode) {
      // Store discount code in cart store
      setDiscountCode(promoCode)
      
      // Show notification
      toast.success(
        `Flash sale discount ${promoCode} is ready! It will be applied at checkout.`,
        {
          duration: 5000,
          icon: '🎉',
          style: {
            borderRadius: '10px',
            background: '#333',
            color: '#fff',
          },
        }
      )
      
      // Clean URL (remove query params for cleaner URL)
      if (flashSaleId) {
        const newUrl = window.location.pathname + (searchParams.get('category') ? `?category=${searchParams.get('category')}` : '')
        router.replace(newUrl, { scroll: false })
      }
    }
    
    // Check sessionStorage for flash sale discount
    const storedDiscount = sessionStorage.getItem('flash_sale_discount')
    if (storedDiscount && !promoCode) {
      setDiscountCode(storedDiscount)
    }
  }, [searchParams, setDiscountCode, router])

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [filters])

  const fetchCategories = async () => {
    try {
      const { api } = await import('@clothing-shop/utils')
      const response = await api.get('/categories')
      setCategories(response.data || [])
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const { api } = await import('@clothing-shop/utils')
      const params: any = {}
      if (filters.category) params.category = filters.category
      if (filters.search) params.search = filters.search
      if (filters.minPrice) params.minPrice = filters.minPrice
      if (filters.maxPrice) params.maxPrice = filters.maxPrice
      params.sort = filters.sort
      params.order = filters.order
      // Add cache-busting parameter
      params._t = Date.now()

      const response = await api.get('/products', { params })
      const products = response.data.products || []
      
      // Debug: Log products with discounts
      const productsWithDiscounts = products.filter((p: any) => p.discount?.isActive)
      if (productsWithDiscounts.length > 0) {
        console.log('Products with active discounts:', productsWithDiscounts.map((p: any) => ({
          name: p.name,
          discount: p.discount
        })))
      }
      
      setProducts(products)
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading && products.length === 0) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4 py-12">
          <ProductGridSkeleton count={6} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Simple Header with Gradient - Matching Other Pages */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-purple-600 text-white">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center">
            <h1 className="text-2xl md:text-3xl font-semibold text-white mb-1">
              Products
            </h1>
            {products.length > 0 && (
              <p className="text-sm text-white/90">
                {products.length} {products.length === 1 ? 'product' : 'products'} available
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-12 bg-gray-50 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-7xl mx-auto"
          >
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Filters Sidebar */}
              <aside className="lg:col-span-1" style={{ overflow: 'visible' }}>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="sticky top-24 z-10"
                >
                  <div className="flex items-center gap-3 mb-4 lg:hidden">
                    <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Filters</h2>
                  </div>
                  <ProductFilters
                    categories={categories}
                    filters={filters}
                    onFilterChange={setFilters}
                    products={products}
                  />
                </motion.div>
              </aside>

              {/* Products Grid */}
              <main className="lg:col-span-3">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                >
                  {products.length > 0 ? (
                    <>
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                          </div>
                          <div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                              {products.length} {products.length === 1 ? 'Product' : 'Products'} Found
                            </h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {filters.category || filters.search || filters.minPrice || filters.maxPrice
                                ? 'Filtered results'
                                : 'All available products'}
                            </p>
                          </div>
                        </div>
                      </div>
                      <ProductGrid products={products} loading={loading} />
                    </>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-center py-20"
                    >
                      <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                        <ShoppingBag className="w-12 h-12 text-gray-400" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        No products found
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-6">
                        {filters.category || filters.search || filters.minPrice || filters.maxPrice
                          ? 'Try adjusting your filters to see more results'
                          : 'No products available at the moment'}
                      </p>
                      {(filters.category || filters.search || filters.minPrice || filters.maxPrice) && (
                        <button
                          onClick={() => {
                            setFilters({
                              category: '',
                              search: '',
                              minPrice: '',
                              maxPrice: '',
                              sort: 'createdAt',
                              order: 'desc',
                            })
                          }}
                          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                        >
                          Clear All Filters
                        </button>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              </main>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
