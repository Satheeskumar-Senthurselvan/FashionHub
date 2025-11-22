'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Check, X, Star } from 'lucide-react'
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

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchReviews()
  }, [])

  const fetchReviews = async () => {
    setLoading(true)
    try {
      const response = await api.get('/reviews')
      setReviews(response.data || [])
    } catch (error) {
      console.error('Error fetching reviews:', error)
    } finally {
      setLoading(false)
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

  const filteredReviews = filterStatus === 'all'
    ? reviews
    : reviews.filter(r => r.status === filterStatus)

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
          <Star className="w-6 h-6 text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Review Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Moderate and manage product reviews</p>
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
                {review.status !== 'approved' && (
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
                {review.status !== 'rejected' && (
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
              </div>
            </div>
          </motion.div>
        ))}
        </div>
      )}
    </div>
  )
}

