'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import Link from 'next/link'
import { LoadingSpinner, LoadingButton, SkeletonLoader } from '@clothing-shop/ui'
import { ArrowLeft, ShoppingCart, User, MapPin, CreditCard, Calendar, Package, CheckCircle, XCircle, Clock, Truck } from 'lucide-react'
import toast from 'react-hot-toast'
import Image from 'next/image'
import { motion } from 'framer-motion'

export default function AdminOrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchOrder()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id])

  const fetchOrder = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.get(`/orders/${params.id}`)
      setOrder(response.data)
    } catch (error: any) {
      console.error('Error fetching order:', error)
      if (error.response?.status === 404) {
        setError('Order not found')
      } else {
        setError('Failed to load order details')
      }
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (status: string) => {
    setUpdating(true)
    try {
      await api.put(`/orders/${params.id}`, { orderStatus: status })
      toast.success('Order status updated')
      fetchOrder()
    } catch (error) {
      toast.error('Failed to update order status')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-6">
          <div className="flex items-center gap-3">
            <div className="bg-gray-200 dark:bg-gray-700 h-12 w-12 rounded-xl" />
            <div className="space-y-2">
              <div className="bg-gray-200 dark:bg-gray-700 h-8 rounded w-64" />
              <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-48" />
            </div>
          </div>
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 space-y-4">
              <div className="bg-gray-200 dark:bg-gray-700 h-6 rounded w-32" />
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="bg-gray-200 dark:bg-gray-700 h-24 w-24 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-3/4" />
                      <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 space-y-3">
                  <div className="bg-gray-200 dark:bg-gray-700 h-6 rounded w-24" />
                  <div className="space-y-2">
                    <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-full" />
                    <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-12 max-w-2xl mx-auto">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">Order Not Found</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">{error || 'The order you\'re looking for doesn\'t exist.'}</p>
            <Link 
              href="/orders" 
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Orders
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link 
            href="/orders" 
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </Link>
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
            <ShoppingCart className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div className="min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-1">
              Order #{order.orderNumber}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
              Order details and customer information
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={order.orderStatus}
            onChange={(e) => updateOrderStatus(e.target.value)}
            disabled={updating}
            className={`px-4 py-3 rounded-xl border-2 font-semibold transition-all text-sm ${
              updating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-md'
            } ${
              order.orderStatus === 'delivered'
                ? 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700'
                : order.orderStatus === 'cancelled'
                ? 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700'
                : order.orderStatus === 'processing'
                ? 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700'
                : order.orderStatus === 'shipped'
                ? 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-700'
                : 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700'
            }`}
          >
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 lg:p-8">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
              <Package className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Order Items</h2>
          </div>
          <div className="space-y-4">
            {order.items?.map((item: any, index: number) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex gap-4 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors border border-gray-200 dark:border-gray-700"
              >
                <div className="relative w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-xl overflow-hidden flex-shrink-0">
                  {item.product?.images?.[0]?.url ? (
                    <Image
                      src={item.product.images[0].url}
                      alt={item.product.name || 'Product'}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                      No Image
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2">{item.product?.name || 'Product'}</h3>
                  <div className="flex flex-wrap gap-3 text-sm text-gray-600 dark:text-gray-400">
                    {item.size && <span>Size: <span className="font-semibold text-gray-900 dark:text-white">{item.size}</span></span>}
                    {item.color && <span>Color: <span className="font-semibold text-gray-900 dark:text-white">{item.color}</span></span>}
                    <span>Qty: <span className="font-semibold text-gray-900 dark:text-white">{item.quantity}</span></span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-lg text-gray-900 dark:text-white">{formatCurrency(item.price * item.quantity)}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{formatCurrency(item.price)} each</p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-3">
            <div className="flex justify-between text-gray-700 dark:text-gray-300">
              <span>Subtotal</span>
              <span className="font-semibold">{formatCurrency(order.subtotal || 0)}</span>
            </div>
            <div className="flex justify-between text-gray-700 dark:text-gray-300">
              <span>Shipping</span>
              <span className="font-semibold">{formatCurrency(order.shipping || 0)}</span>
            </div>
            <div className="flex justify-between text-gray-700 dark:text-gray-300">
              <span>Tax</span>
              <span className="font-semibold">{formatCurrency(order.tax || 0)}</span>
            </div>
            {order.discount && order.discount > 0 && (
              <div className="flex justify-between text-green-600 dark:text-green-400">
                <span>Discount</span>
                <span className="font-semibold">-{formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-xl font-bold pt-3 border-t border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
              <span>Total</span>
              <span>{formatCurrency(order.total || 0)}</span>
            </div>
          </div>
        </div>

        {/* Order Info */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                <User className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Customer Information</h2>
            </div>
            <div className="space-y-3">
              <div>
                <span className="text-sm text-gray-600 dark:text-gray-400 block mb-1">Name</span>
                <p className="font-semibold text-gray-900 dark:text-white">{order.user?.name || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600 dark:text-gray-400 block mb-1">Email</span>
                <p className="font-semibold text-gray-900 dark:text-white break-all">{order.user?.email || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                <MapPin className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Shipping Address</h2>
            </div>
            <div className="space-y-2 text-gray-700 dark:text-gray-300">
              <p className="font-semibold text-gray-900 dark:text-white">{order.shippingAddress?.name || 'N/A'}</p>
              <p>{order.shippingAddress?.street || 'N/A'}</p>
              <p>
                {order.shippingAddress?.city || ''}{order.shippingAddress?.city && order.shippingAddress?.state ? ', ' : ''}
                {order.shippingAddress?.state || ''} {order.shippingAddress?.zipCode || ''}
              </p>
              <p>{order.shippingAddress?.country || 'N/A'}</p>
              {order.shippingAddress?.phone && (
                <p className="pt-2 border-t border-gray-200 dark:border-gray-700">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Phone:</span>{' '}
                  <span className="font-semibold">{order.shippingAddress.phone}</span>
                </p>
              )}
            </div>
          </div>

          {/* Order Information */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Order Information</h2>
            </div>
            <div className="space-y-4">
              <div>
                <span className="text-sm text-gray-600 dark:text-gray-400 block mb-2">Payment Status</span>
                <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold ${
                  order.paymentStatus === 'paid'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                    : order.paymentStatus === 'failed'
                    ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                }`}>
                  {(order.paymentStatus || 'pending').charAt(0).toUpperCase() + (order.paymentStatus || 'pending').slice(1)}
                </span>
              </div>
              <div>
                <span className="text-sm text-gray-600 dark:text-gray-400 block mb-1">Payment Method</span>
                <p className="font-semibold text-gray-900 dark:text-white capitalize">{order.paymentMethod || 'N/A'}</p>
              </div>
              <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span>Order Date</span>
                </div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>
              {order.updatedAt && (
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
                    <Clock className="w-4 h-4" />
                    <span>Last Updated</span>
                  </div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {new Date(order.updatedAt).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

