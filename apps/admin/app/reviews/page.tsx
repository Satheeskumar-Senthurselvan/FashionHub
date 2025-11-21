'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Check, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingSpinner } from '@clothing-shop/ui'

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
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Review Management</h1>

      <div className="mb-6">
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

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner text="Loading reviews..." />
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => (
          <div key={review._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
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
                <span className={`px-2 py-1 rounded text-sm ${
                  review.status === 'approved' ? 'bg-green-100 text-green-800' :
                  review.status === 'rejected' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {review.status}
                </span>
              </div>
              <div className="flex gap-2">
                {review.status !== 'approved' && (
                  <button
                    onClick={() => updateReviewStatus(review._id, 'approved')}
                    disabled={updatingId === review._id}
                    className="p-2 text-green-600 hover:bg-green-50 rounded disabled:opacity-50"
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
                    className="p-2 text-red-600 hover:bg-red-50 rounded disabled:opacity-50"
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
          </div>
        ))}
        </div>
      )}
    </div>
  )
}

