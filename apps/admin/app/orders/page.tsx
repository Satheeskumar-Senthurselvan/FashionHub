'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Download, ShoppingCart } from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingSpinner, TableSkeleton } from '@clothing-shop/ui'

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

  const filteredOrders = filterStatus === 'all' 
    ? orders 
    : orders.filter(o => o.orderStatus === filterStatus)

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

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <ShoppingCart className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Order Management</h1>
            <p className="text-gray-600 dark:text-gray-400">View and manage customer orders</p>
          </div>
        </div>
        <button onClick={exportOrders} className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all flex items-center gap-2">
          <Download size={20} />
          Export CSV
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <div className="flex items-center gap-4">
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Filter by Status:</label>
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
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-6 animate-pulse">
            <div className="bg-gray-200 dark:bg-gray-700 h-9 rounded w-48" />
            <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-32" />
          </div>
          <TableSkeleton rows={8} columns={7} />
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="px-6 py-5 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Orders ({filteredOrders.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Order #</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Customer</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Items</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Total</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Status</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Date</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="p-4">
                      <span className="font-mono text-sm font-semibold text-primary-600 dark:text-primary-400">
                        {order.orderNumber}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                          {order.user?.name?.charAt(0).toUpperCase() || 'N'}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {order.user?.name || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {order.items?.length || 0} items
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(order.total)}
                      </span>
                    </td>
                    <td className="p-4">
                      <select
                        value={order.orderStatus}
                        onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                        disabled={updatingId === order._id}
                        className={`px-3 py-1.5 rounded-lg text-sm font-semibold border-2 transition-all ${
                          updatingId === order._id ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-md'
                        } ${
                          order.orderStatus === 'delivered'
                            ? 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700'
                            : order.orderStatus === 'cancelled'
                            ? 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700'
                            : order.orderStatus === 'processing'
                            ? 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700'
                            : 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700'
                        }`}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <Link
                        href={`/orders/${order._id}`}
                        className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium text-sm transition-colors"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredOrders.length === 0 && (
            <div className="p-12 text-center">
              <div className="flex flex-col items-center gap-3">
                <ShoppingCart className="text-gray-400" size={48} />
                <p className="text-gray-500 dark:text-gray-400 font-medium">No orders found</p>
                <p className="text-sm text-gray-400 dark:text-gray-500">Orders will appear here once customers place them</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

