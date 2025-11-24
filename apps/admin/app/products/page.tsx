'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Search, X, ShoppingCart, Package, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import Link from 'next/link'
import { LoadingSpinner, TableSkeleton } from '@clothing-shop/ui'
import { LoadingButton } from '@clothing-shop/ui'
import ImageUpload from '@/components/ImageUpload'
import DataTable, { Column } from '@/components/DataTable'
import Image from 'next/image'

export default function AdminProductsPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any>(null)

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchProducts()
    fetchCategories()
  }, [])

  const fetchProducts = async () => {
    try {
      // Add cache-busting parameter to ensure fresh data
      const response = await api.get('/products', {
        params: {
          _t: Date.now(), // Timestamp to bypass cache
        },
      })
      setProducts(response.data.products || [])
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories')
      setCategories(response.data || [])
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    
    setDeletingId(id)
    try {
      await api.delete(`/products/${id}`)
      toast.success('Product deleted')
      fetchProducts()
    } catch (error) {
      toast.error('Failed to delete product')
    } finally {
      setDeletingId(null)
    }
  }

  const handleExport = () => {
    const csv = [
      ['Name', 'Category', 'Price', 'Status', 'Featured', 'Best Seller', 'New Arrival'].join(','),
      ...products.map(product => [
        `"${product.name}"`,
        product.category?.name || 'N/A',
        product.price,
        product.status || 'active',
        product.featured ? 'Yes' : 'No',
        product.bestSeller ? 'Yes' : 'No',
        product.newArrival ? 'Yes' : 'No'
      ].join(','))
    ].join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `products-${new Date().toISOString()}.csv`
    a.click()
    toast.success('Products exported successfully')
  }

  const productColumns: Column<any>[] = [
    {
      key: 'images',
      label: 'Image',
      render: (product) => (
        <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
          <Image
            src={product.images?.[0]?.url || '/placeholder.jpg'}
            alt={product.name}
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (product) => (
        <div>
          <a 
            href={`http://localhost:3000/products/${product.slug || product._id}`} 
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
      render: (product) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">{product.category?.name || 'N/A'}</span>
      ),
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
        return (
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
            status === 'active' 
              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
              : status === 'inactive'
              ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
          }`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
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
        <button
          onClick={() => {
            setEditingProduct(null)
            setShowForm(true)
          }}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
        >
          <Plus size={20} />
          Add Product
        </button>
      </div>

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
        data={products}
        columns={productColumns}
        searchable={true}
        searchPlaceholder="Search products by name, SKU, or description..."
        exportable={true}
        onExport={handleExport}
        pagination={true}
        pageSize={10}
        loading={loading}
        emptyMessage="No products found. Try adjusting your search criteria."
        emptyIcon={<Package className="text-gray-400" size={48} />}
        rowActions={(product) => (
          <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => {
                          setEditingProduct(product)
                          setShowForm(true)
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        disabled={deletingId === product._id}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg disabled:opacity-50 transition-colors"
                        title="Delete"
                      >
                        {deletingId === product._id ? (
                          <LoadingSpinner size="sm" />
                        ) : (
                          <Trash2 size={18} />
                        )}
                      </button>
            </div>
          )}
      />
    </div>
  )
}

function ProductForm({ product, categories, onClose, onSuccess }: any) {
  const [fullProduct, setFullProduct] = useState<any>(null)
  const [loadingProduct, setLoadingProduct] = useState(false)
  const [formData, setFormData] = useState({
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
            images: fetchedProduct?.images || [],
            variants: fetchedProduct?.variants || [],
          })

          // Extract sizes and colors from variants
          if (fetchedProduct?.variants && fetchedProduct.variants.length > 0) {
            const sizes = fetchedProduct.variants.map((v: any) => v.size).filter(Boolean)
            const colors = fetchedProduct.variants.map((v: any) => v.color).filter(Boolean)
            setAvailableSizes([...new Set(sizes)])
            setAvailableColors([...new Set(colors)])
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
      const sizes = formData.variants.map((v: any) => v.size).filter(Boolean)
      const colors = formData.variants.map((v: any) => v.color).filter(Boolean)
      const uniqueSizes = [...new Set(sizes)]
      const uniqueColors = [...new Set(colors)]
      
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
      const combinations: any[] = []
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

  const updateVariant = (index: number, field: string, value: any) => {
    const updatedVariants = [...formData.variants]
    updatedVariants[index] = { ...updatedVariants[index], [field]: value }
    setFormData({ ...formData, variants: updatedVariants })
  }

  const removeVariant = (index: number) => {
    setFormData({
      ...formData,
      variants: formData.variants.filter((_: any, i: number) => i !== index)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Build discount object properly - remove undefined values
      let discountData = null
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

      const data = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        discount: discountData,
      }
      
      // Remove undefined values to ensure clean data
      Object.keys(data).forEach(key => {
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
                  {categories.map((cat) => (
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
                  {formData.variants.map((variant: any, index: number) => (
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
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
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

