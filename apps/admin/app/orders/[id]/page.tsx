'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import Link from 'next/link'
import { LoadingSpinner } from '@clothing-shop/ui'
import { LoadingButton } from '@clothing-shop/ui'
import toast from 'react-hot-toast'
import Image from 'next/image'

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
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner fullScreen={false} text="Loading order details..." />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="text-center py-12">
        <h1 className="text-3xl font-bold mb-4">Order Not Found</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">{error || 'The order you\'re looking for doesn\'t exist.'}</p>
        <Link href="/orders" className="btn-primary inline-block">
          Back to Orders
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link href="/orders" className="text-primary-600 hover:underline mb-2 inline-block">
            ← Back to Orders
          </Link>
          <h1 className="text-3xl font-bold">Order #{order.orderNumber}</h1>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={order.orderStatus}
            onChange={(e) => updateOrderStatus(e.target.value)}
            disabled={updating}
            className={`px-4 py-2 rounded-lg border font-medium ${
              updating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
            } ${
              order.orderStatus === 'delivered'
                ? 'bg-green-100 text-green-800 border-green-300'
                : order.orderStatus === 'cancelled'
                ? 'bg-red-100 text-red-800 border-red-300'
                : 'bg-yellow-100 text-yellow-800 border-yellow-300'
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

      <div className="grid md:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Order Items</h2>
          <div className="space-y-4">
            {order.items?.map((item: any, index: number) => (
              <div key={index} className="flex gap-4 border-b border-gray-200 dark:border-gray-700 pb-4">
                <div className="relative w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded flex-shrink-0">
                  {item.product?.images?.[0]?.url ? (
                    <Image
                      src={item.product.images[0].url}
                      alt={item.product.name || 'Product'}
                      fill
                      className="object-cover rounded"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                      No Image
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{item.product?.name || 'Product'}</h3>
                  {item.size && <p className="text-sm text-gray-500">Size: {item.size}</p>}
                  {item.color && <p className="text-sm text-gray-500">Color: {item.color}</p>}
                  <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(item.price * item.quantity)}</p>
                  <p className="text-sm text-gray-500">{formatCurrency(item.price)} each</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t space-y-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{formatCurrency(order.shipping || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>{formatCurrency(order.tax || 0)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span>Total</span>
              <span>{formatCurrency(order.total || 0)}</span>
            </div>
          </div>
        </div>

        {/* Order Info */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Customer Information</h2>
            <div className="space-y-2 text-gray-600 dark:text-gray-400">
              <p><span className="font-semibold text-gray-900 dark:text-white">Name:</span> {order.user?.name || 'N/A'}</p>
              <p><span className="font-semibold text-gray-900 dark:text-white">Email:</span> {order.user?.email || 'N/A'}</p>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Shipping Address</h2>
            <div className="text-gray-600 dark:text-gray-400 space-y-1">
              <p>{order.shippingAddress?.name || 'N/A'}</p>
              <p>{order.shippingAddress?.street || 'N/A'}</p>
              <p>
                {order.shippingAddress?.city || ''}, {order.shippingAddress?.state || ''} {order.shippingAddress?.zipCode || ''}
              </p>
              <p>{order.shippingAddress?.country || 'N/A'}</p>
              {order.shippingAddress?.phone && <p>Phone: {order.shippingAddress.phone}</p>}
            </div>
          </div>

          {/* Order Status */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Order Information</h2>
            <div className="space-y-3">
              <div>
                <span className="font-semibold">Payment Status:</span>{' '}
                <span className={`px-2 py-1 rounded text-sm ${
                  order.paymentStatus === 'paid'
                    ? 'bg-green-100 text-green-800'
                    : order.paymentStatus === 'failed'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {order.paymentStatus || 'pending'}
                </span>
              </div>
              <div>
                <span className="font-semibold">Payment Method:</span> {order.paymentMethod || 'N/A'}
              </div>
              <div>
                <span className="font-semibold">Order Date:</span>{' '}
                {new Date(order.createdAt).toLocaleString()}
              </div>
              {order.updatedAt && (
                <div>
                  <span className="font-semibold">Last Updated:</span>{' '}
                  {new Date(order.updatedAt).toLocaleString()}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

