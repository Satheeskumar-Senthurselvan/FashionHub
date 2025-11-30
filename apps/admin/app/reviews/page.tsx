'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Check, X, Star, Plus, XCircle, Archive, RotateCcw, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { LoadingSpinner, TableSkeleton } from '@clothing-shop/ui'

export default function AdminReviewsPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [reviews, setReviews] = useState<any[]>([])
  const [filterStatus, setFilterStatus] = useState('all')
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [includeArchived, setIncludeArchived] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [products, setProducts] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [newReview, setNewReview] = useState({
    product: '',
    user: '',
    rating: 5,
    title: '',
    comment: '',
    status: 'approved'
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchReviews()
    fetchProducts()
    fetchUsers()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products?limit=1000')
      setProducts(response.data?.products || response.data || [])
    } catch (error) {
      console.error('Error fetching products:', error)
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users')
      setUsers(response.data?.users || response.data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const fetchReviews = async () => {
    setLoading(true)
    try {
      const response = await api.get(`/reviews?includeArchived=${includeArchived}`)
      setReviews(response.data || [])
    } catch (error) {
      console.error('Error fetching reviews:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated() && isAdmin()) {
      fetchReviews()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [includeArchived])

  const handleArchive = async (reviewId: string, isArchived: boolean) => {
    if (!confirm(`Are you sure you want to ${isArchived ? 'unarchive' : 'archive'} this review?`)) {
      return
    }

    setActionLoading(reviewId)
    try {
      const endpoint = isArchived ? `/reviews/${reviewId}/unarchive` : `/reviews/${reviewId}/archive`
      await api.post(endpoint)
      toast.success(`Review ${isArchived ? 'unarchived' : 'archived'} successfully`)
      fetchReviews()
    } catch (error: any) {
      toast.error(error.response?.data?.message || `Failed to ${isArchived ? 'unarchive' : 'archive'} review`)
    } finally {
      setActionLoading(null)
    }
  }

  const updateReviewStatus = async (reviewId: string, status: string) => {
    setUpdatingId(reviewId)
    try {
      await api.put(`/reviews/${reviewId}`, { status })
      toast.success('Review status updated')
      fetchReviews()
    } catch (error) {
      toast.error('Failed to update review')
    } finally {
      setUpdatingId(null)
    }
  }

  const createReview = async () => {
    if (!newReview.product || !newReview.user || !newReview.comment.trim()) {
      toast.error('Please fill in all required fields (Product, Customer, and Comment)')
      return
    }

    setIsSubmitting(true)
    try {
      const reviewData: any = {
        product: newReview.product,
        user: newReview.user,
        rating: newReview.rating,
        comment: newReview.comment,
        status: newReview.status,
      }

      if (newReview.title) {
        reviewData.title = newReview.title
      }

      await api.post('/reviews/admin', reviewData)
      toast.success('Review created successfully')
      setShowAddModal(false)
      setNewReview({
        product: '',
        user: '',
        rating: 5,
        title: '',
        comment: '',
        status: 'approved'
      })
      fetchReviews()
    } catch (error: any) {
      console.error('Error creating review:', error)
      toast.error(error.response?.data?.message || 'Failed to create review')
    } finally {
      setIsSubmitting(false)
    }
  }

  const filteredReviews = filterStatus === 'all'
    ? reviews
    : reviews.filter(r => r.status === filterStatus)

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Star className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Review Management</h1>
            <p className="text-gray-600 dark:text-gray-400">Moderate and manage product reviews</p>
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
            {includeArchived ? 'Show Active Reviews' : 'Show Archived Reviews'}
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <Plus size={20} />
            Add Review
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <div className="flex items-center gap-4">
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Filter by Status:</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input w-48"
          >
            <option value="all">All Reviews</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="mb-6 animate-pulse">
            <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-48" />
          </div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 animate-pulse">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 space-y-2">
                  <div className="bg-gray-200 dark:bg-gray-700 h-5 rounded w-1/3" />
                  <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-1/4" />
                </div>
                <div className="bg-gray-200 dark:bg-gray-700 h-8 rounded w-24" />
              </div>
              <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-full mb-2" />
              <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-5/6" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review, index) => (
          <motion.div
            key={review._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold">{review.user?.name}</span>
                  <span className="text-gray-500">on</span>
                  <span className="text-primary-600">{review.product?.name}</span>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={i < review.rating ? 'text-yellow-400' : 'text-gray-300'}>★</span>
                    ))}
                  </div>
                  {review.isArchived && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                      <Archive size={10} />
                      ARCHIVED
                    </span>
                  )}
                </div>
                {review.title && <h3 className="font-semibold mb-2">{review.title}</h3>}
                <p className="text-gray-600 dark:text-gray-400 mb-2">{review.comment}</p>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                  review.status === 'approved' 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                  review.status === 'rejected' 
                    ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                  'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                }`}>
                  {review.status.charAt(0).toUpperCase() + review.status.slice(1)}
                </span>
              </div>
              <div className="flex gap-2">
                {!review.isArchived && review.status !== 'approved' && (
                  <button
                    onClick={() => updateReviewStatus(review._id, 'approved')}
                    disabled={updatingId === review._id}
                    className="p-2.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg disabled:opacity-50 transition-colors shadow-sm hover:shadow-md"
                    title="Approve"
                  >
                    {updatingId === review._id ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <Check size={18} />
                    )}
                  </button>
                )}
                {!review.isArchived && review.status !== 'rejected' && (
                  <button
                    onClick={() => updateReviewStatus(review._id, 'rejected')}
                    disabled={updatingId === review._id}
                    className="p-2.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg disabled:opacity-50 transition-colors shadow-sm hover:shadow-md"
                    title="Reject"
                  >
                    {updatingId === review._id ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <X size={18} />
                    )}
                  </button>
                )}
                <button
                  onClick={() => handleArchive(review._id, review.isArchived)}
                  disabled={actionLoading === review._id}
                  className={`p-2.5 rounded-lg transition-colors shadow-sm hover:shadow-md disabled:opacity-50 ${
                    review.isArchived
                      ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                      : 'text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20'
                  }`}
                  title={review.isArchived ? 'Unarchive' : 'Archive'}
                >
                  {actionLoading === review._id ? (
                    <LoadingSpinner size="sm" />
                  ) : review.isArchived ? (
                    <RotateCcw size={18} />
                  ) : (
                    <Archive size={18} />
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        ))}
        </div>
      )}

      {/* Add Review Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Add New Review</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <XCircle className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Product *
                </label>
                <select
                  value={newReview.product}
                  onChange={(e) => setNewReview({ ...newReview, product: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                >
                  <option value="">Select a product</option>
                  {products.map((product) => (
                    <option key={product._id} value={product._id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Customer *
                </label>
                <select
                  value={newReview.user}
                  onChange={(e) => setNewReview({ ...newReview, user: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                  required
                >
                  <option value="">Select a customer</option>
                  {users.map((user) => (
                    <option key={user._id} value={user._id}>
                      {user.name} {user.email ? `(${user.email})` : ''}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Select a customer from your user list. If the customer doesn&apos;t exist, create them in Users first.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Rating *
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setNewReview({ ...newReview, rating })}
                      className={`p-2 rounded-lg transition-all ${
                        newReview.rating >= rating
                          ? 'text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20'
                          : 'text-gray-300 hover:text-yellow-300'
                      }`}
                    >
                      <Star
                        size={32}
                        className={newReview.rating >= rating ? 'fill-current' : ''}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Review Title (Optional)
                </label>
                <input
                  type="text"
                  value={newReview.title}
                  onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                  placeholder="Enter review title"
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Review Comment *
                </label>
                <textarea
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  placeholder="Enter customer review comment"
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Status *
                </label>
                <select
                  value={newReview.status}
                  onChange={(e) => setNewReview({ ...newReview, status: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                >
                  <option value="approved">Approved (Show immediately)</option>
                  <option value="pending">Pending (Requires approval)</option>
                </select>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-4">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-6 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={createReview}
                disabled={isSubmitting}
                className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus size={20} />
                    Create Review
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

