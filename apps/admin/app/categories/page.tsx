'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Plus, Edit, Archive, RotateCcw, FolderTree, X, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { LoadingButton, LoadingSpinner, TableSkeleton } from '@clothing-shop/ui'
import ImageUpload from '@/components/ImageUpload'

export default function AdminCategoriesPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [categories, setCategories] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingCategory, setEditingCategory] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [includeArchived, setIncludeArchived] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    setLoading(true)
    try {
      const response = await api.get(`/categories?includeArchived=${includeArchived}`)
      setCategories(response.data || [])
    } catch (error) {
      console.error('Error fetching categories:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated() && isAdmin()) {
      fetchCategories()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [includeArchived])

  const handleArchive = async (id: string, isArchived: boolean) => {
    if (!confirm(`Are you sure you want to ${isArchived ? 'unarchive' : 'archive'} this category?`)) {
      return
    }

    setActionLoading(id)
    try {
      const endpoint = isArchived ? `/categories/${id}/unarchive` : `/categories/${id}/archive`
      await api.post(endpoint)
      toast.success(`Category ${isArchived ? 'unarchived' : 'archived'} successfully`)
      fetchCategories()
    } catch (error: any) {
      toast.error(error.response?.data?.message || `Failed to ${isArchived ? 'unarchive' : 'archive'} category`)
    } finally {
      setActionLoading(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between animate-pulse">
          <div className="bg-gray-200 dark:bg-gray-700 h-9 rounded w-64" />
          <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-32" />
        </div>
        <TableSkeleton rows={6} columns={4} />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <FolderTree className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Category Management</h1>
            <p className="text-gray-600 dark:text-gray-400">Organize your products into categories</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIncludeArchived(!includeArchived)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all ${
              includeArchived
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <Filter size={18} />
            {includeArchived ? 'Show Active Categories' : 'Show Archived Categories'}
          </button>
          <button
            onClick={() => {
              setEditingCategory(null)
              setShowForm(true)
            }}
            className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
          >
            <Plus size={20} />
            Add Category
          </button>
        </div>
      </div>

      {showForm && (
        <CategoryForm
          category={editingCategory}
          onClose={() => {
            setShowForm(false)
            setEditingCategory(null)
          }}
          onSuccess={() => {
            setShowForm(false)
            setEditingCategory(null)
            fetchCategories()
          }}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <motion.div
            key={category._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl transition-all"
          >
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{category.name}</h3>
              {category.isArchived && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                  <Archive size={10} />
                  ARCHIVED
                </span>
              )}
            </div>
            {category.description && (
              <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">{category.description}</p>
            )}
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => {
                  setEditingCategory(category)
                  setShowForm(true)
                }}
                disabled={category.isArchived}
                className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                  category.isArchived
                    ? 'bg-gray-200 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
                title={category.isArchived ? 'Cannot edit archived category. Unarchive it first.' : 'Edit category'}
              >
                <Edit size={18} />
                Edit
              </button>
              <button
                onClick={() => handleArchive(category._id, category.isArchived)}
                disabled={actionLoading === category._id}
                className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed ${
                  category.isArchived
                    ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white'
                    : 'bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white'
                }`}
              >
                {actionLoading === category._id ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : category.isArchived ? (
                  <>
                    <RotateCcw size={18} />
                    Unarchive
                  </>
                ) : (
                  <>
                    <Archive size={18} />
                    Archive
                  </>
                )}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function CategoryForm({ category, onClose, onSuccess }: any) {
  const isArchived = category?.isArchived === true
  
  const [formData, setFormData] = useState({
    name: category?.name || '',
    slug: category?.slug || '',
    description: category?.description || '',
    image: category?.image || '',
    featured: category?.featured || false,
    order: category?.order || 0,
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Prevent submission if archived
    if (isArchived) {
      toast.error('Cannot update archived category. Please unarchive it first.')
      return
    }
    
    setIsLoading(true)

    try {
      if (category?._id) {
        await api.put(`/categories/${category._id}`, formData)
        toast.success('Category updated')
      } else {
        await api.post('/categories', formData)
        toast.success('Category created')
      }
      onSuccess()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save category')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700 my-8"
      >
        <div className="p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                <FolderTree className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {category ? 'Edit Category' : 'Add New Category'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          
          {isArchived && (
            <div className="mb-6 p-4 bg-orange-50 dark:bg-orange-900/20 border-2 border-orange-200 dark:border-orange-800 rounded-xl">
              <div className="flex items-start gap-3">
                <Archive className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-orange-900 dark:text-orange-300 mb-1">Archived Category</p>
                  <p className="text-sm text-orange-700 dark:text-orange-400">
                    This category is archived and cannot be edited. Please unarchive it first to make changes.
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="Enter category name"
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
                placeholder="category-name"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all resize-none"
                rows={3}
                placeholder="Category description"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Category Image
              </label>
              <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4">
                <ImageUpload
                  images={formData.image ? [{ url: formData.image, alt: formData.name || '' }] : []}
                  onChange={(images) => setFormData({ ...formData, image: images[0]?.url || '' })}
                  multiple={false}
                  folder="categories"
                  maxImages={1}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Display Order
                </label>
                <input
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                  placeholder="0"
                />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors w-full">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer"
                  />
                  <span className="font-semibold text-gray-900 dark:text-white">Featured Category</span>
                </label>
              </div>
            </div>
            
            <div className="flex gap-4 justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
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
                disabled={isArchived}
                className={`px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 ${
                  isArchived ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                Save Category
              </LoadingButton>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  )
}

