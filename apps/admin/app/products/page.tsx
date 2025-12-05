'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit, Trash2, Search, X, ShoppingCart, Package, ExternalLink, Archive, RotateCcw, Filter, Power, PowerOff, Copy, CheckSquare, Square, BarChart3, Download, Upload, AlertCircle, TrendingUp, TrendingDown, DollarSign, Layers } from 'lucide-react'
import toast from 'react-hot-toast'
import Link from 'next/link'
import { LoadingSpinner, TableSkeleton } from '@clothing-shop/ui'
import { LoadingButton } from '@clothing-shop/ui'
import ImageUpload from '@/components/ImageUpload'
import DataTable, { Column } from '@/components/DataTable'
import Image from 'next/image'
import type { Product, Category, ProductImage, ProductVariant, ProductDiscount } from '@clothing-shop/types'

// Extended Product type for admin
interface ExtendedProduct extends Omit<Product, 'category' | 'images' | 'variants' | 'discount'> {
  category?: Category | { _id: string; name: string; slug: string } | string
  images?: ProductImage[] | string[]
  variants?: ProductVariant[]
  discount?: ProductDiscount
}

interface ProductStats {
  total: number
  active: number
  inactive: number
  archived: number
  featured: number
  bestSeller: number
  newArrival: number
  lowStock: number
  totalValue: number
}

interface FilterState {
  status: 'all' | 'active' | 'inactive' | 'draft'
  category: string
  featured: 'all' | 'yes' | 'no'
  bestSeller: 'all' | 'yes' | 'no'
  newArrival: 'all' | 'yes' | 'no'
  priceRange: { min: number; max: number }
  searchQuery: string
}

export default function AdminProductsPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [products, setProducts] = useState<ExtendedProduct[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ExtendedProduct | null>(null)
  const [includeArchived, setIncludeArchived] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set())
  const [bulkActionLoading, setBulkActionLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<FilterState>({
    status: 'all',
    category: 'all',
    featured: 'all',
    bestSeller: 'all',
    newArrival: 'all',
    priceRange: { min: 0, max: 100000 },
    searchQuery: '',
  })
  const [stats, setStats] = useState<ProductStats>({
    total: 0,
    active: 0,
    inactive: 0,
    archived: 0,
    featured: 0,
    bestSeller: 0,
    newArrival: 0,
    lowStock: 0,
    totalValue: 0,
  })

  // Calculate statistics from products
  const calculateStats = useCallback((productsData: ExtendedProduct[]): ProductStats => {
    return productsData.reduce((acc, product) => {
      acc.total++
      if (product.status === 'active') acc.active++
      if (product.status === 'inactive') acc.inactive++
      if (product.isArchived) acc.archived++
      if (product.featured) acc.featured++
      if (product.bestSeller) acc.bestSeller++
      if (product.newArrival) acc.newArrival++
      
      // Calculate low stock (variants with stock < 10)
      const hasLowStock = product.variants?.some(v => (v.stock || 0) < 10) || false
      if (hasLowStock) acc.lowStock++
      
      // Calculate total inventory value
      const productValue = product.price * (product.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0)
      acc.totalValue += productValue
      
      return acc
    }, {
      total: 0,
      active: 0,
      inactive: 0,
      archived: 0,
      featured: 0,
      bestSeller: 0,
      newArrival: 0,
      lowStock: 0,
      totalValue: 0,
    })
  }, [])

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchProducts()
    fetchCategories()
  }, [])

  const fetchProducts = async (retryCount = 0) => {
    try {
      setLoading(true)
      // Add cache-busting parameter to ensure fresh data
      const response = await api.get('/products', {
        params: {
          _t: Date.now(), // Timestamp to bypass cache
          includeArchived: includeArchived ? 'true' : 'false', // Send as string to match API expectation
        },
      })
      const productsData = response.data.products || []
      setProducts(productsData)
      setStats(calculateStats(productsData))
    } catch (error: any) {
      console.error('Error fetching products:', error)
      // Retry logic for network errors
      if (retryCount < 3 && (!error.response || error.response?.status >= 500)) {
        setTimeout(() => fetchProducts(retryCount + 1), 1000 * (retryCount + 1))
      } else {
        toast.error('Failed to load products. Please refresh the page.', {
          duration: 5000,
        })
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated() && isAdmin()) {
      fetchProducts()
      setSelectedProducts(new Set()) // Clear selection when filter changes
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [includeArchived])

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories')
      setCategories(response.data || [])
    } catch (error) {
      console.error('Error fetching categories:', error)
      toast.error('Failed to load categories')
    }
  }

  // Filter products based on current filters
  const filteredProducts = useMemo(() => {
    let filtered = [...products]

    // Search filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase()
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.description?.toLowerCase().includes(query) ||
        p.slug.toLowerCase().includes(query) ||
        p.variants?.some(v => v.sku?.toLowerCase().includes(query))
      )
    }

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(p => p.status === filters.status)
    }

    // Category filter
    if (filters.category !== 'all') {
      filtered = filtered.filter(p => {
        const categoryId = typeof p.category === 'string' ? p.category : p.category?._id
        return categoryId === filters.category
      })
    }

    // Featured filter
    if (filters.featured !== 'all') {
      filtered = filtered.filter(p => filters.featured === 'yes' ? p.featured : !p.featured)
    }

    // Best Seller filter
    if (filters.bestSeller !== 'all') {
      filtered = filtered.filter(p => filters.bestSeller === 'yes' ? p.bestSeller : !p.bestSeller)
    }

    // New Arrival filter
    if (filters.newArrival !== 'all') {
      filtered = filtered.filter(p => filters.newArrival === 'yes' ? p.newArrival : !p.newArrival)
    }

    // Price range filter
    filtered = filtered.filter(p => 
      p.price >= filters.priceRange.min && p.price <= filters.priceRange.max
    )

    return filtered
  }, [products, filters])

  // Bulk operations
  const handleBulkArchive = async (archive: boolean) => {
    if (selectedProducts.size === 0) {
      toast.error('Please select at least one product')
      return
    }

    const action = archive ? 'archive' : 'restore'
    const count = selectedProducts.size
    if (!confirm(`Are you sure you want to ${action} ${count} product(s)?`)) {
      return
    }

    setBulkActionLoading(true)
    try {
      const promises = Array.from(selectedProducts).map(id => {
        const endpoint = archive ? `/products/${id}/archive` : `/products/${id}/unarchive`
        return api.post(endpoint)
      })
      
      await Promise.all(promises)
      toast.success(`✅ Successfully ${archive ? 'archived' : 'restored'} ${count} product(s)`)
      setSelectedProducts(new Set())
      await fetchProducts()
    } catch (error: any) {
      toast.error(`Failed to ${action} products: ${error.response?.data?.message || error.message}`)
    } finally {
      setBulkActionLoading(false)
    }
  }

  const handleBulkStatusChange = async (status: 'active' | 'inactive') => {
    if (selectedProducts.size === 0) {
      toast.error('Please select at least one product')
      return
    }

    const count = selectedProducts.size
    if (!confirm(`Change status to ${status.toUpperCase()} for ${count} product(s)?`)) {
      return
    }

    setBulkActionLoading(true)
    try {
      const promises = Array.from(selectedProducts).map(id =>
        api.put(`/products/${id}`, { status })
      )
      
      await Promise.all(promises)
      toast.success(`✅ Successfully updated ${count} product(s) to ${status.toUpperCase()}`)
      setSelectedProducts(new Set())
      await fetchProducts()
    } catch (error: any) {
      toast.error(`Failed to update products: ${error.response?.data?.message || error.message}`)
    } finally {
      setBulkActionLoading(false)
    }
  }


  const handleDuplicate = async (id: string) => {
    const product = products.find(p => p._id === id)
    if (!product) return

    setActionLoading(id)
    try {
      const response = await api.get(`/products/${id}`)
      const productData = response.data.product || response.data
      
      // Create duplicate with modified name and slug
      const duplicateData = {
        ...productData,
        name: `${productData.name} (Copy)`,
        slug: `${productData.slug}-copy-${Date.now()}`,
        status: 'draft', // Set to draft by default
        isArchived: false,
      }
      
      delete duplicateData._id
      delete duplicateData.createdAt
      delete duplicateData.updatedAt
      delete duplicateData.archivedAt
      delete duplicateData.archivedBy

      await api.post('/products', duplicateData)
      toast.success(`✅ Product "${product.name}" duplicated successfully`)
      await fetchProducts()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to duplicate product')
    } finally {
      setActionLoading(null)
    }
  }

  const handleArchive = async (id: string, isArchived: boolean) => {
    const product = products.find(p => p._id === id)
    const productName = product?.name || 'this product'
    
    if (isArchived) {
      // Restoring - unarchive product
      if (!confirm(`Restore "${productName}"?\n\nThis will:\n• Restore the product\n• Set status to Active\n• Make it available to customers again`)) {
        return
      }
    } else {
      // Archiving - soft delete
      if (!confirm(`Archive "${productName}"?\n\nThis will:\n• Hide the product from customers\n• Set status to Inactive\n• Keep all product data for future reference\n• You can unarchive it later if needed`)) {
        return
      }
    }

    setActionLoading(id)
    try {
      const endpoint = isArchived ? `/products/${id}/unarchive` : `/products/${id}/archive`
      await api.post(endpoint)
      toast.success(
        isArchived 
          ? `✅ "${productName}" has been restored and is now Active` 
          : `📦 "${productName}" has been archived`,
        {
          duration: 4000,
          icon: isArchived ? '✅' : '📦',
        }
      )
      // Refresh the list to show updated status
      await fetchProducts()
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to ${isArchived ? 'restore' : 'archive'} product`
      toast.error(errorMessage, { duration: 5000 })
    } finally {
      setActionLoading(null)
    }
  }

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const product = products.find(p => p._id === id)
    const productName = product?.name || 'this product'
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
    
    if (!confirm(`Change "${productName}" status to ${newStatus.toUpperCase()}?`)) {
      return
    }

    setActionLoading(id)
    try {
      await api.put(`/products/${id}`, { status: newStatus })
      toast.success(`✅ "${productName}" status changed to ${newStatus.toUpperCase()}`, {
        duration: 3000,
      })
      await fetchProducts()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update product status')
    } finally {
      setActionLoading(null)
    }
  }


  const handleExport = (format: 'csv' | 'json' = 'csv') => {
    const dataToExport = filteredProducts.length > 0 ? filteredProducts : products
    
    if (format === 'csv') {
      const csv = [
        ['Name', 'Slug', 'Category', 'Price', 'Status', 'Featured', 'Best Seller', 'New Arrival', 'Archived', 'Stock'].join(','),
        ...dataToExport.map(product => {
          const totalStock = product.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0
          return [
            `"${product.name}"`,
            `"${product.slug}"`,
            typeof product.category === 'object' ? `"${product.category?.name || 'N/A'}"` : 'N/A',
            product.price,
            product.status || 'active',
            product.featured ? 'Yes' : 'No',
            product.bestSeller ? 'Yes' : 'No',
            product.newArrival ? 'Yes' : 'No',
            product.isArchived ? 'Yes' : 'No',
            totalStock
          ].join(',')
        })
      ].join('\n')
      
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `products-${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success(`✅ Exported ${dataToExport.length} product(s) as CSV`)
    } else {
      const json = JSON.stringify(dataToExport, null, 2)
      const blob = new Blob([json], { type: 'application/json' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `products-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success(`✅ Exported ${dataToExport.length} product(s) as JSON`)
    }
  }

  const toggleProductSelection = (id: string) => {
    setSelectedProducts(prev => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }

  const toggleAllSelection = () => {
    if (selectedProducts.size === filteredProducts.length) {
      setSelectedProducts(new Set())
    } else {
      setSelectedProducts(new Set(filteredProducts.map(p => p._id)))
    }
  }

  const productColumns: Column<ExtendedProduct>[] = [
    {
      key: 'select',
      label: '',
      render: (product) => (
        <button
          onClick={(e) => {
            e.stopPropagation()
            toggleProductSelection(product._id)
          }}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          aria-label={`Select ${product.name}`}
        >
          {selectedProducts.has(product._id) ? (
            <CheckSquare size={20} className="text-primary-600 dark:text-primary-400" />
          ) : (
            <Square size={20} className="text-gray-400" />
          )}
        </button>
      ),
    },
    {
      key: 'images',
      label: 'Image',
      render: (product) => {
        const imageUrl = Array.isArray(product.images) && product.images.length > 0
          ? (typeof product.images[0] === 'string' ? product.images[0] : (product.images[0] as ProductImage).url)
          : '/placeholder.jpg'
        return (
          <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
        )
      },
    },
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (product) => (
        <div>
          <a 
            href={`${process.env.NEXT_PUBLIC_WEB_URL || 'https://yourdomain.com'}/products/${product.slug || product._id}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors flex items-center gap-1 group"
          >
            {product.name}
            <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
          {product.slug && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 font-mono">{product.slug}</p>
          )}
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      sortable: true,
      render: (product) => {
        const categoryName = typeof product.category === 'string' 
          ? 'N/A' 
          : product.category?.name || 'N/A'
        return (
          <span className="text-sm text-gray-600 dark:text-gray-400">{categoryName}</span>
        )
      },
    },
    {
      key: 'price',
      label: 'Price',
      sortable: true,
      render: (product) => (
        <div>
          <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(product.price)}</span>
          {product.discount?.isActive && product.discount?.percentage > 0 && (
            <p className="text-xs text-green-600 dark:text-green-400">
              {product.discount.percentage}% off
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (product) => {
        const status = product.status || 'active'
        const isArchived = product.isArchived === true
        
        return (
          <div className="flex flex-col gap-1.5">
            {/* Primary Status Badge */}
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
              isArchived
                ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                : status === 'active' 
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
                : status === 'inactive'
                ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
            }`}>
              {isArchived ? (
                <>
                  <Archive size={12} className="mr-1" />
                  ARCHIVED
                </>
              ) : (
                status.charAt(0).toUpperCase() + status.slice(1)
              )}
            </span>
            {/* Secondary Status (if archived, show original status) */}
            {isArchived && (
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                status === 'active' 
                  ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' 
                  : status === 'inactive'
                  ? 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                  : 'bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
              }`}>
                Was: {status.charAt(0).toUpperCase() + status.slice(1)}
              </span>
            )}
          </div>
        )
      },
    },
    {
      key: 'flags',
      label: 'Flags',
      render: (product) => (
        <div className="flex flex-wrap gap-1.5">
          {product.featured && (
            <span className="px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 rounded text-xs font-semibold">
              ★ Featured
            </span>
          )}
          {product.bestSeller && (
            <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded text-xs font-semibold">
              🔥 Best
            </span>
          )}
          {product.newArrival && (
            <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded text-xs font-semibold">
              NEW
            </span>
          )}
          {!product.featured && !product.bestSeller && !product.newArrival && (
            <span className="text-xs text-gray-400">-</span>
          )}
        </div>
      ),
    },
  ]

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="bg-gray-200 dark:bg-gray-700 h-9 rounded w-48 animate-pulse" />
          <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-32 animate-pulse" />
        </div>
        <div className="mb-6">
          <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-full max-w-md animate-pulse" />
        </div>
        <TableSkeleton rows={8} columns={7} />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <ShoppingCart className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Product Management</h1>
            <p className="text-gray-600 dark:text-gray-400">Manage your product catalog, inventory, and pricing</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg ${
              showFilters
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
            aria-label="Toggle filters"
          >
            <Filter size={18} />
            Filters
            {(filters.status !== 'all' || filters.category !== 'all' || filters.searchQuery) && (
              <span className="ml-1 px-2 py-0.5 bg-primary-100 dark:bg-primary-900/30 rounded text-xs text-primary-700 dark:text-primary-300">
                Active
              </span>
            )}
          </button>
          <button
            onClick={() => setIncludeArchived(!includeArchived)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg ${
              includeArchived
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <Archive size={18} />
            {includeArchived ? 'Show Active' : 'Show Archived'}
          </button>
          <div className="relative">
            <button
              onClick={() => handleExport('csv')}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all shadow-md hover:shadow-lg flex items-center gap-2"
              title="Export as CSV"
            >
              <Download size={18} />
            </button>
          </div>
          <button
            onClick={() => {
              setEditingProduct(null)
              setShowForm(true)
            }}
            className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
            aria-label="Add new product"
          >
            <Plus size={20} />
            Add Product
          </button>
        </div>
      </div>

      {/* Statistics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Products</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
            </div>
            <Package className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.active}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Archived</p>
              <p className="text-2xl font-bold text-gray-600 dark:text-gray-400">{stats.archived}</p>
            </div>
            <Archive className="w-8 h-8 text-gray-600 dark:text-gray-400" />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Low Stock</p>
              <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{stats.lowStock}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-orange-600 dark:text-orange-400" />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Inventory Value</p>
              <p className="text-lg font-bold text-primary-600 dark:text-primary-400">
                {formatCurrency(stats.totalValue)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </div>
        </motion.div>
      </div>

      {/* Advanced Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
                  className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                >
                  <option value="all">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Price Range</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.priceRange.min || ''}
                    onChange={(e) => setFilters({ ...filters, priceRange: { ...filters.priceRange, min: Number(e.target.value) || 0 } })}
                    className="w-full px-3 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.priceRange.max || ''}
                    onChange={(e) => setFilters({ ...filters, priceRange: { ...filters.priceRange, max: Number(e.target.value) || 100000 } })}
                    className="w-full px-3 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Flags</label>
                <div className="flex gap-2">
                  <select
                    value={filters.featured}
                    onChange={(e) => setFilters({ ...filters, featured: e.target.value as any })}
                    className="flex-1 px-3 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                  >
                    <option value="all">Featured: All</option>
                    <option value="yes">Featured: Yes</option>
                    <option value="no">Featured: No</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setFilters({
                  status: 'all',
                  category: 'all',
                  featured: 'all',
                  bestSeller: 'all',
                  newArrival: 'all',
                  priceRange: { min: 0, max: 100000 },
                  searchQuery: '',
                })}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
              >
                Clear Filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bulk Actions Toolbar */}
      {selectedProducts.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary-50 dark:bg-primary-900/20 border-2 border-primary-200 dark:border-primary-800 rounded-xl p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="font-semibold text-primary-900 dark:text-primary-100">
              {selectedProducts.size} product(s) selected
            </span>
            <button
              onClick={toggleAllSelection}
              className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
            >
              {selectedProducts.size === filteredProducts.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBulkStatusChange('active')}
              disabled={bulkActionLoading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <Power size={16} />
              Activate
            </button>
            <button
              onClick={() => handleBulkStatusChange('inactive')}
              disabled={bulkActionLoading}
              className="px-4 py-2 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <PowerOff size={16} />
              Deactivate
            </button>
            <button
              onClick={() => handleBulkArchive(true)}
              disabled={bulkActionLoading}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <Archive size={16} />
              Archive
            </button>
            {bulkActionLoading && <LoadingSpinner size="sm" />}
          </div>
        </motion.div>
      )}

      {showForm && (
        <ProductForm
          product={editingProduct}
          categories={categories}
          onClose={() => {
            setShowForm(false)
            setEditingProduct(null)
          }}
          onSuccess={async () => {
            setShowForm(false)
            setEditingProduct(null)
            await new Promise(resolve => setTimeout(resolve, 300))
            fetchProducts()
          }}
        />
      )}

      <DataTable
        data={filteredProducts}
        columns={productColumns}
        searchable={true}
        searchPlaceholder="Search products by name, SKU, or description..."
        exportable={false}
        pagination={true}
        pageSize={10}
        loading={loading}
        emptyMessage="No products found. Try adjusting your search criteria or filters."
        emptyIcon={<Package className="text-gray-400" size={48} />}
        rowActions={(product) => {
          // More robust check for archived status - handle boolean or when viewing archived list
          // When includeArchived is true, all products shown should be archived
          const isArchived = includeArchived 
            ? (product.isArchived !== false && product.isArchived !== undefined)
            : (product.isArchived === true)
          const isActionLoading = actionLoading === product._id
          const currentStatus = product.status || 'active'
          
          return (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              {/* Duplicate Button - Hidden for archived products */}
              {!isArchived && (
                <button
                  onClick={() => handleDuplicate(product._id)}
                  disabled={isActionLoading}
                  className="p-2 rounded-lg transition-all shadow-sm hover:shadow-md hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20"
                  title="Duplicate product"
                  aria-label={`Duplicate ${product.name}`}
                >
                  <Copy size={18} />
                </button>
              )}
              
              {/* Edit Button - Hidden for archived products */}
              {!isArchived && (
                <button
                  onClick={() => {
                    setEditingProduct(product)
                    setShowForm(true)
                  }}
                  disabled={isActionLoading}
                  className="p-2 rounded-lg transition-all shadow-sm hover:shadow-md hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                  title="Edit product"
                  aria-label={`Edit ${product.name}`}
                >
                  <Edit size={18} />
                </button>
              )}
              
              {/* Status Toggle Button - Hidden for archived products */}
              {!isArchived && (
                <button
                  onClick={() => handleToggleStatus(product._id, currentStatus)}
                  disabled={isActionLoading}
                  className={`p-2 rounded-lg transition-all shadow-sm hover:shadow-md hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
                    currentStatus === 'active'
                      ? 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20'
                      : 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`}
                  title={currentStatus === 'active' ? 'Deactivate product (hide from customers)' : 'Activate product (show to customers)'}
                  aria-label={`${currentStatus === 'active' ? 'Deactivate' : 'Activate'} ${product.name}`}
                >
                  {isActionLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : currentStatus === 'active' ? (
                    <PowerOff size={18} />
                  ) : (
                    <Power size={18} />
                  )}
                </button>
              )}
              
              {/* Restore Button - ALWAYS visible for archived products */}
              {isArchived ? (
                <button
                  onClick={() => handleArchive(product._id, true)}
                  disabled={isActionLoading}
                  className="p-2 rounded-lg transition-all shadow-sm hover:shadow-md hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
                  title="Restore product to make it available again"
                  aria-label={`Restore ${product.name}`}
                >
                  {isActionLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <RotateCcw size={18} />
                  )}
                </button>
              ) : (
                // Archive Button - For non-archived products
                <button
                  onClick={() => handleArchive(product._id, false)}
                  disabled={isActionLoading}
                  className="p-2 rounded-lg transition-all shadow-sm hover:shadow-md hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                  title="Archive product (soft delete)"
                  aria-label={`Archive ${product.name}`}
                >
                  {isActionLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <Archive size={18} />
                  )}
                </button>
              )}
            </div>
          )
        }}
      />
    </div>
  )
}

interface ProductFormProps {
  product: ExtendedProduct | null
  categories: Category[]
  onClose: () => void
  onSuccess: () => void | Promise<void>
}

function ProductForm({ product, categories, onClose, onSuccess }: ProductFormProps) {
  const isArchived = product?.isArchived === true
  const [fullProduct, setFullProduct] = useState<ExtendedProduct | null>(null)
  const [loadingProduct, setLoadingProduct] = useState(false)
  const [formData, setFormData] = useState<{
    name: string
    slug: string
    description: string
    shortDescription: string
    price: number
    discountPercentage: number
    discountStartDate: string
    discountEndDate: string
    discountActive: boolean
    category: string
    tags: string
    featured: boolean
    bestSeller: boolean
    newArrival: boolean
    status: 'active' | 'inactive' | 'draft'
    images: ProductImage[]
    variants: ProductVariant[]
  }>({
    name: '',
    slug: '',
    description: '',
    shortDescription: '',
    price: 0,
    discountPercentage: 0,
    discountStartDate: '',
    discountEndDate: '',
    discountActive: false,
    category: '',
    tags: '',
    featured: false,
    bestSeller: false,
    newArrival: false,
    status: 'active',
    images: [],
    variants: [],
  })
  
  const [availableSizes, setAvailableSizes] = useState<string[]>([])
  const [availableColors, setAvailableColors] = useState<string[]>([])
  const [newSize, setNewSize] = useState('')
  const [newColor, setNewColor] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Fetch full product data when editing
  useEffect(() => {
    const fetchFullProduct = async () => {
      if (product?._id) {
        setLoadingProduct(true)
        try {
          const response = await api.get(`/products/${product._id}`)
          const fetchedProduct = response.data.product || response.data
          
          // Block editing archived products - close form immediately if archived
          if (fetchedProduct?.isArchived === true) {
            toast.error('❌ Cannot edit archived product. Please unarchive it first.', {
              duration: 5000,
              icon: '⚠️',
            })
            setLoadingProduct(false)
            // Close form immediately
            onClose()
            return
          }
          
          setFullProduct(fetchedProduct)
          
          // Initialize form data with fetched product
          setFormData({
            name: fetchedProduct?.name || '',
            slug: fetchedProduct?.slug || '',
            description: fetchedProduct?.description || '',
            shortDescription: fetchedProduct?.shortDescription || '',
            price: fetchedProduct?.price || 0,
            discountPercentage: fetchedProduct?.discount?.percentage || 0,
            discountStartDate: fetchedProduct?.discount?.startDate 
              ? new Date(fetchedProduct.discount.startDate).toISOString().split('T')[0] 
              : '',
            discountEndDate: fetchedProduct?.discount?.endDate 
              ? new Date(fetchedProduct.discount.endDate).toISOString().split('T')[0] 
              : '',
            discountActive: fetchedProduct?.discount?.isActive || false,
            category: fetchedProduct?.category?._id || fetchedProduct?.category || '',
            tags: fetchedProduct?.tags?.join(', ') || '',
            featured: fetchedProduct?.featured || false,
            bestSeller: fetchedProduct?.bestSeller || false,
            newArrival: fetchedProduct?.newArrival || false,
            status: fetchedProduct?.status || 'active',
            images: (fetchedProduct?.images || []) as ProductImage[],
            variants: (fetchedProduct?.variants || []) as ProductVariant[],
          })

          // Extract sizes and colors from variants
          if (fetchedProduct?.variants && fetchedProduct.variants.length > 0) {
            const sizes = fetchedProduct.variants.map((v: any) => v.size).filter(Boolean)
            const colors = fetchedProduct.variants.map((v: any) => v.color).filter(Boolean)
            setAvailableSizes(Array.from(new Set(sizes)))
            setAvailableColors(Array.from(new Set(colors)))
          }
        } catch (error) {
          console.error('Error fetching product:', error)
          toast.error('Failed to load product data')
        } finally {
          setLoadingProduct(false)
        }
      } else {
        // New product - reset form
        setFormData({
          name: '',
          slug: '',
          description: '',
          shortDescription: '',
          price: 0,
          discountPercentage: 0,
          discountStartDate: '',
          discountEndDate: '',
          discountActive: false,
          category: '',
          tags: '',
          featured: false,
          bestSeller: false,
          newArrival: false,
          status: 'active',
          images: [],
          variants: [],
        })
        setAvailableSizes([])
        setAvailableColors([])
      }
    }

    fetchFullProduct()
  }, [product?._id])

  // Update sizes and colors when variants change
  useEffect(() => {
    if (formData.variants.length > 0) {
      const sizes = formData.variants.map((v) => v.size).filter(Boolean) as string[]
      const colors = formData.variants.map((v) => v.color).filter(Boolean) as string[]
      const uniqueSizes = Array.from(new Set(sizes))
      const uniqueColors = Array.from(new Set(colors))
      
      // Only update if there are changes to avoid unnecessary re-renders
      if (JSON.stringify(uniqueSizes.sort()) !== JSON.stringify(availableSizes.sort())) {
        setAvailableSizes(uniqueSizes)
      }
      if (JSON.stringify(uniqueColors.sort()) !== JSON.stringify(availableColors.sort())) {
        setAvailableColors(uniqueColors)
      }
    }
  }, [formData.variants])

  const addSize = () => {
    if (newSize.trim() && !availableSizes.includes(newSize.trim())) {
      setAvailableSizes([...availableSizes, newSize.trim()])
      setNewSize('')
    }
  }

  const removeSize = (size: string) => {
    setAvailableSizes(availableSizes.filter(s => s !== size))
    // Remove variants with this size
    setFormData({
      ...formData,
      variants: formData.variants.filter((v: any) => v.size !== size)
    })
  }

  const addColor = () => {
    if (newColor.trim() && !availableColors.includes(newColor.trim())) {
      setAvailableColors([...availableColors, newColor.trim()])
      setNewColor('')
    }
  }

  const removeColor = (color: string) => {
    setAvailableColors(availableColors.filter(c => c !== color))
    // Remove variants with this color
    setFormData({
      ...formData,
      variants: formData.variants.filter((v: any) => v.color !== color)
    })
  }

  const addVariant = () => {
    if (availableSizes.length === 0 || availableColors.length === 0) {
      toast.error('Please add at least one size and one color first')
      return
    }
    
    // Generate all size/color combinations if variants are empty
    if (formData.variants.length === 0) {
      const combinations: ProductVariant[] = []
      availableSizes.forEach(size => {
        availableColors.forEach(color => {
          combinations.push({
            size,
            color,
            stock: 0,
            sku: `${formData.slug || 'product'}-${size}-${color}`.toUpperCase().replace(/\s+/g, '-')
          })
        })
      })
      setFormData({ ...formData, variants: combinations })
      toast.success('Variants generated successfully')
    }
  }

  const updateVariant = (index: number, field: keyof ProductVariant, value: string | number) => {
    const updatedVariants = [...formData.variants]
    updatedVariants[index] = { ...updatedVariants[index], [field]: value }
    setFormData({ ...formData, variants: updatedVariants })
  }

  const removeVariant = (index: number) => {
    setFormData({
      ...formData,
      variants: formData.variants.filter((_, i) => i !== index)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Safety check: Prevent submission if archived (should never reach here if form blocks properly)
    if (isArchived || fullProduct?.isArchived) {
      toast.error('❌ Cannot update archived product. Please unarchive it first.', {
        duration: 5000,
        icon: '⚠️',
      })
      onClose()
      return
    }
    
    setIsLoading(true)

    try {
      // Build discount object properly - remove undefined values
      type DiscountData = {
        percentage: number
        isActive: boolean
        startDate?: Date
        endDate?: Date
      }
      
      let discountData: DiscountData | null = null
      if (formData.discountActive && formData.discountPercentage > 0) {
        discountData = {
          percentage: Number(formData.discountPercentage) || 0,
          isActive: true,
        }
        if (formData.discountStartDate) {
          discountData.startDate = new Date(formData.discountStartDate)
        }
        if (formData.discountEndDate) {
          discountData.endDate = new Date(formData.discountEndDate)
        }
      } else if (formData.discountPercentage > 0) {
        // Keep discount data but set isActive to false
        discountData = {
          percentage: Number(formData.discountPercentage) || 0,
          isActive: false,
        }
        if (formData.discountStartDate) {
          discountData.startDate = new Date(formData.discountStartDate)
        }
        if (formData.discountEndDate) {
          discountData.endDate = new Date(formData.discountEndDate)
        }
      }

      const data: any = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        discount: discountData,
      }
      
      // Remove undefined values to ensure clean data
      Object.keys(data).forEach((key: string) => {
        if (data[key] === undefined) {
          delete data[key]
        }
      })
      
      // Log discount data for debugging
      if (discountData) {
        console.log('Sending discount data:', discountData)
      }

      if (fullProduct?._id || product?._id) {
        const productId = fullProduct?._id || product?._id
        await api.put(`/products/${productId}`, data)
        toast.success('Product updated')
      } else {
        await api.post('/products', data)
        toast.success('Product created')
      }
      onSuccess()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save product')
    } finally {
      setIsLoading(false)
    }
  }

  if (loadingProduct) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700 p-6 lg:p-8"
        >
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
            <span className="ml-3 text-gray-600 dark:text-gray-400">Loading product data...</span>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700"
      >
        <div className="p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {product ? 'Edit Product' : 'Add New Product'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                  placeholder="Enter product name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Slug *
                </label>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                  placeholder="product-name"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Description *
              </label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all resize-none"
                rows={4}
                placeholder="Detailed product description"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Short Description
              </label>
              <textarea
                value={formData.shortDescription}
                onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all resize-none"
                rows={2}
                placeholder="Brief product summary"
              />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Price (Rs.) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Category *
                </label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all cursor-pointer"
                >
                  <option value="">Select category</option>
                  {categories.map((cat: any) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Discount Section */}
            <div className="border-2 border-primary-200 dark:border-primary-800 rounded-xl p-6 bg-primary-50 dark:bg-primary-900/20">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                  <span className="text-primary-600 dark:text-primary-400 font-bold">%</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Discount & Offers</h3>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Discount Percentage (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={formData.discountPercentage}
                    onChange={(e) => setFormData({ ...formData, discountPercentage: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                    placeholder="0"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.discountActive}
                      onChange={(e) => setFormData({ ...formData, discountActive: e.target.checked })}
                      className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">Activate Discount</span>
                  </label>
                </div>
              </div>

              {formData.discountActive && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Discount Start Date
                    </label>
                    <input
                      type="date"
                      value={formData.discountStartDate}
                      onChange={(e) => setFormData({ ...formData, discountStartDate: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Discount End Date
                    </label>
                    <input
                      type="date"
                      value={formData.discountEndDate}
                      onChange={(e) => setFormData({ ...formData, discountEndDate: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                    />
                  </div>
                </div>
              )}

              {formData.discountPercentage > 0 && formData.price > 0 && (
                <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <span className="font-semibold">Discounted Price:</span>{' '}
                    <span className="text-green-600 dark:text-green-400 font-bold text-lg">
                      Rs. {((formData.price * (100 - formData.discountPercentage)) / 100).toFixed(2)}
                    </span>
                    {' '}(Save Rs. {(formData.price * formData.discountPercentage / 100).toFixed(2)})
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="tag1, tag2, tag3"
              />
            </div>

            {/* Product Sizes Section */}
            <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30">
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-4">Product Sizes</label>
              <div className="flex gap-3 mb-4">
                <input
                  type="text"
                  value={newSize}
                  onChange={(e) => setNewSize(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSize())}
                  className="flex-1 px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                  placeholder="Add size (e.g., S, M, L, XL)"
                />
                <button
                  type="button"
                  onClick={addSize}
                  className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center"
                >
                  <Plus size={20} />
                </button>
              </div>
              {availableSizes.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((size) => (
                    <span
                      key={size}
                      className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm"
                    >
                      {size}
                      <button
                        type="button"
                        onClick={() => removeSize(size)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Product Colors Section */}
            <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30">
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-4">Product Colors</label>
              <div className="flex gap-3 mb-4">
                <input
                  type="text"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())}
                  className="flex-1 px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                  placeholder="Add color (e.g., Red, Blue, Black)"
                />
                <button
                  type="button"
                  onClick={addColor}
                  className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center"
                >
                  <Plus size={20} />
                </button>
              </div>
              {availableColors.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {availableColors.map((color) => (
                    <span
                      key={color}
                      className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm"
                    >
                      {color}
                      <button
                        type="button"
                        onClick={() => removeColor(color)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Product Variants Section */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex justify-between items-center mb-3">
                <label className="block text-sm font-medium">Product Variants</label>
                <div className="flex gap-2">
                  {availableSizes.length > 0 && availableColors.length > 0 && formData.variants.length === 0 && (
                    <button
                      type="button"
                      onClick={addVariant}
                      className="text-sm px-3 py-1 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all"
                    >
                      Generate All Combinations
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({
                        ...formData,
                        variants: [
                          ...formData.variants,
                          {
                            size: availableSizes[0] || '',
                            color: availableColors[0] || '',
                            stock: 0,
                            sku: ''
                          }
                        ]
                      })
                    }}
                    className="text-sm px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all flex items-center gap-1"
                  >
                    <Plus size={14} />
                    Add Variant
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                Manage stock and SKU for each size/color combination
              </p>
              
              {formData.variants.length > 0 ? (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {formData.variants.map((variant, index: number) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg"
                    >
                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-gray-600 dark:text-gray-400 mb-1 block">Size</label>
                          <select
                            value={variant.size || ''}
                            onChange={(e) => updateVariant(index, 'size', e.target.value)}
                            className="input text-sm"
                          >
                            <option value="">Select size</option>
                            {availableSizes.map(size => (
                              <option key={size} value={size}>{size}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-gray-600 dark:text-gray-400 mb-1 block">Color</label>
                          <select
                            value={variant.color || ''}
                            onChange={(e) => updateVariant(index, 'color', e.target.value)}
                            className="input text-sm"
                          >
                            <option value="">Select color</option>
                            {availableColors.map(color => (
                              <option key={color} value={color}>{color}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-gray-600 dark:text-gray-400 mb-1 block">Stock</label>
                          <input
                            type="number"
                            min="0"
                            value={variant.stock || 0}
                            onChange={(e) => updateVariant(index, 'stock', parseInt(e.target.value) || 0)}
                            className="input text-sm"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-600 dark:text-gray-400 mb-1 block">SKU</label>
                          <input
                            type="text"
                            value={variant.sku || ''}
                            onChange={(e) => updateVariant(index, 'sku', e.target.value)}
                            className="input text-sm"
                            placeholder="Auto-generated"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeVariant(index)}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                  {availableSizes.length === 0 || availableColors.length === 0
                    ? 'Add sizes and colors first, then generate variants'
                    : 'No variants added. Click "Generate All Combinations" to create all size/color combinations or "Add Variant" to add manually.'}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' | 'draft' })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all cursor-pointer"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Product Images
              </label>
              <div className="mb-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  <span className="font-semibold">Recommended Image Size (Matching Koskii):</span> Upload images with <strong>3:4 aspect ratio</strong> (0.75) matching Koskii&apos;s product images. Grid displays at 720px width (720x960px). 
                  <br /><br />
                  <strong>Recommended Upload Sizes:</strong>
                  <br />• <strong>1440x1920px</strong> (optimal quality, 2x grid size)
                  <br />• <strong>1200x1600px</strong> (high quality)
                  <br />• <strong>900x1200px</strong> (standard quality)
                  <br /><br />
                  <strong>Minimum:</strong> 600x800px | <strong>Maximum file size:</strong> 5MB per image
                  <br />All sizes must maintain exact 3:4 aspect ratio (width ÷ height = 0.75)
                </p>
              </div>
              <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4">
                <ImageUpload
                  images={formData.images}
                  onChange={(images) => setFormData({ ...formData, images })}
                  multiple={true}
                  folder="products"
                  maxImages={10}
                />
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-6">
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-4">
                Product Flags
              </label>
              <div className="grid grid-cols-3 gap-4">
                <label className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-2 border-gray-200 dark:border-gray-700">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer"
                  />
                  <span className="font-semibold text-gray-900 dark:text-white">Featured</span>
                </label>
                <label className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-2 border-gray-200 dark:border-gray-700">
                  <input
                    type="checkbox"
                    checked={formData.bestSeller}
                    onChange={(e) => setFormData({ ...formData, bestSeller: e.target.checked })}
                    className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer"
                  />
                  <span className="font-semibold text-gray-900 dark:text-white">Best Seller</span>
                </label>
                <label className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-2 border-gray-200 dark:border-gray-700">
                  <input
                    type="checkbox"
                    checked={formData.newArrival}
                    onChange={(e) => setFormData({ ...formData, newArrival: e.target.checked })}
                    className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer"
                  />
                  <span className="font-semibold text-gray-900 dark:text-white">New Arrival</span>
                </label>
              </div>
            </div>
            <div className="flex gap-4 justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
              <button 
                type="button" 
                onClick={onClose} 
                className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all shadow-md hover:shadow-lg"
              >
                Cancel
              </button>
              <LoadingButton 
                type="submit" 
                isLoading={isLoading}
                className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {product ? 'Update Product' : 'Create Product'}
              </LoadingButton>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  )
}

