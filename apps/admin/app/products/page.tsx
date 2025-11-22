'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Search, X, ShoppingCart } from 'lucide-react'
import toast from 'react-hot-toast'
import Link from 'next/link'
import { LoadingSpinner, TableSkeleton } from '@clothing-shop/ui'
import { LoadingButton } from '@clothing-shop/ui'
import ImageUpload from '@/components/ImageUpload'

export default function AdminProductsPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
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
      const response = await api.get('/products')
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

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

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

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search products by name, SKU, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
          </div>
        </div>
      </div>

      {showForm && (
        <ProductForm
          product={editingProduct}
          categories={categories}
          onClose={() => {
            setShowForm(false)
            setEditingProduct(null)
          }}
          onSuccess={() => {
            setShowForm(false)
            setEditingProduct(null)
            fetchProducts()
          }}
        />
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-5 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Products ({filteredProducts.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Image</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Name</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Category</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Price</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Status</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Featured</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredProducts.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <td className="p-4">
                    <img
                      src={product.images[0]?.url || '/placeholder.jpg'}
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded-lg shadow-sm"
                    />
                  </td>
                  <td className="p-4">
                    <a 
                      href={`http://localhost:3000/products/${product.slug || product._id}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    >
                      {product.name}
                    </a>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{product.category?.name || 'N/A'}</span>
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(product.price)}</span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                      (product.status || 'active') === 'active' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
                        : (product.status || 'active') === 'inactive'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                    }`}>
                      {(product.status || 'active').charAt(0).toUpperCase() + (product.status || 'active').slice(1)}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      {product.featured && <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 rounded text-xs font-semibold">★ Featured</span>}
                      {product.bestSeller && <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded text-xs font-semibold">🔥 Best</span>}
                      {product.newArrival && <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded text-xs font-semibold">NEW</span>}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredProducts.length === 0 && (
            <div className="p-12 text-center">
              <div className="flex flex-col items-center gap-3">
                <Package className="text-gray-400" size={48} />
                <p className="text-gray-500 dark:text-gray-400 font-medium">No products found</p>
                <p className="text-sm text-gray-400 dark:text-gray-500">Try adjusting your search criteria</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ProductForm({ product, categories, onClose, onSuccess }: any) {
  // Extract unique sizes and colors from variants
  const getAvailableSizes = () => {
    if (product?.variants && product.variants.length > 0) {
      const sizes = product.variants.map((v: any) => v.size).filter(Boolean)
      return [...new Set(sizes)]
    }
    return []
  }

  const getAvailableColors = () => {
    if (product?.variants && product.variants.length > 0) {
      const colors = product.variants.map((v: any) => v.color).filter(Boolean)
      return [...new Set(colors)]
    }
    return []
  }

  const [formData, setFormData] = useState({
    name: product?.name || '',
    slug: product?.slug || '',
    description: product?.description || '',
    shortDescription: product?.shortDescription || '',
    price: product?.price || 0,
    compareAtPrice: product?.compareAtPrice || '',
    category: product?.category?._id || product?.category || '',
    tags: product?.tags?.join(', ') || '',
    featured: product?.featured || false,
    bestSeller: product?.bestSeller || false,
    newArrival: product?.newArrival || false,
    status: product?.status || 'active',
    images: product?.images || [],
    variants: product?.variants || [],
  })
  
  const [availableSizes, setAvailableSizes] = useState<string[]>(getAvailableSizes())
  const [availableColors, setAvailableColors] = useState<string[]>(getAvailableColors())
  const [newSize, setNewSize] = useState('')
  const [newColor, setNewColor] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Update sizes and colors when variants change
  useEffect(() => {
    if (formData.variants.length > 0) {
      const sizes = formData.variants.map((v: any) => v.size).filter(Boolean)
      const colors = formData.variants.map((v: any) => v.color).filter(Boolean)
      setAvailableSizes([...new Set(sizes)])
      setAvailableColors([...new Set(colors)])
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
      const data = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        compareAtPrice: formData.compareAtPrice || undefined,
      }

      if (product?._id) {
        await api.put(`/products/${product._id}`, data)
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700"
      >
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Slug *</label>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="input"
                  placeholder="product-name"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description *</label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input"
                rows={4}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Short Description</label>
              <textarea
                value={formData.shortDescription}
                onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                className="input"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Price *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Compare At Price</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.compareAtPrice}
                  onChange={(e) => setFormData({ ...formData, compareAtPrice: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Category *</label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="input"
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="input"
                placeholder="tag1, tag2, tag3"
              />
            </div>

            {/* Product Sizes Section */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <label className="block text-sm font-medium mb-3">Product Sizes</label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newSize}
                  onChange={(e) => setNewSize(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSize())}
                  className="input flex-1"
                  placeholder="Add size (e.g., S, M, L, XL)"
                />
                <button
                  type="button"
                  onClick={addSize}
                  className="px-4 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all"
                >
                  <Plus size={18} />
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
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <label className="block text-sm font-medium mb-3">Product Colors</label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())}
                  className="input flex-1"
                  placeholder="Add color (e.g., Red, Blue, Black)"
                />
                <button
                  type="button"
                  onClick={addColor}
                  className="px-4 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all"
                >
                  <Plus size={18} />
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="input"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
            <div>
              <ImageUpload
                images={formData.images}
                onChange={(images) => setFormData({ ...formData, images })}
                multiple={true}
                folder="products"
                maxImages={10}
              />
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                />
                Featured
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.bestSeller}
                  onChange={(e) => setFormData({ ...formData, bestSeller: e.target.checked })}
                />
                Best Seller
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.newArrival}
                  onChange={(e) => setFormData({ ...formData, newArrival: e.target.checked })}
                />
                New Arrival
              </label>
            </div>
            <div className="flex gap-4 justify-end">
              <button type="button" onClick={onClose} className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
                Cancel
              </button>
              <LoadingButton type="submit" isLoading={isLoading}>
                Save Product
              </LoadingButton>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  )
}

