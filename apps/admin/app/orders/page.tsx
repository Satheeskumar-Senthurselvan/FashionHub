'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Download } from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingSpinner } from '@clothing-shop/ui'

export default function AdminOrdersPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [orders, setOrders] = useState<any[]>([])
  const [filterStatus, setFilterStatus] = useState('all')
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const response = await api.get('/orders')
      setOrders(response.data || [])
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId: string, status: string) => {
    setUpdatingId(orderId)
    try {
      await api.put(`/orders/${orderId}`, { orderStatus: status })
      toast.success('Order status updated')
      fetchOrders()
    } catch (error) {
      toast.error('Failed to update order')
    } finally {
      setUpdatingId(null)
    }
  }

  const exportOrders = () => {
    const csv = [
      ['Order #', 'Customer', 'Total', 'Status', 'Date'].join(','),
      ...filteredOrders.map(order => [
        order.orderNumber,
        order.user?.name || 'N/A',
        order.total,
        order.orderStatus,
        new Date(order.createdAt).toLocaleDateString()
      ].join(','))
    ].join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `orders-${new Date().toISOString()}.csv`
    a.click()
  }

  const filteredOrders = filterStatus === 'all' 
    ? orders 
    : orders.filter(o => o.orderStatus === filterStatus)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Order Management</h1>
        <button onClick={exportOrders} className="btn-secondary flex items-center gap-2">
          <Download size={20} />
          Export CSV
        </button>
      </div>

      <div className="mb-6 flex gap-4">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input w-48"
        >
          <option value="all">All Orders</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner text="Loading orders..." />
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
          <thead className="bg-gray-100 dark:bg-gray-700">
            <tr>
              <th className="text-left p-4">Order #</th>
              <th className="text-left p-4">Customer</th>
              <th className="text-left p-4">Items</th>
              <th className="text-left p-4">Total</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Date</th>
              <th className="text-left p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order._id} className="border-b border-gray-200 dark:border-gray-700">
                <td className="p-4 font-mono text-sm">{order.orderNumber}</td>
                <td className="p-4">{order.user?.name || 'N/A'}</td>
                <td className="p-4">{order.items?.length || 0} items</td>
                <td className="p-4 font-semibold">{formatCurrency(order.total)}</td>
                <td className="p-4">
                  <select
                    value={order.orderStatus}
                    onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                    disabled={updatingId === order._id}
                    className={`px-2 py-1 rounded text-sm border ${
                      updatingId === order._id ? 'opacity-50 cursor-not-allowed' : ''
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
                </td>
                <td className="p-4">{new Date(order.createdAt).toLocaleDateString()}</td>
                <td className="p-4">
                  <Link
                    href={`/orders/${order._id}`}
                    className="text-primary-600 hover:underline"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredOrders.length === 0 && (
          <div className="p-8 text-center text-gray-500">No orders found</div>
        )}
        </div>
      )}
    </div>
  )
}

