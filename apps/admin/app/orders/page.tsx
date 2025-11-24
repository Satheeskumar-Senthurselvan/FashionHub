'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Download, ShoppingCart, CheckCircle2, XCircle, Clock, Package, Truck } from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingSpinner, TableSkeleton } from '@clothing-shop/ui'
import DataTable, { Column } from '@/components/DataTable'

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
      ['Order #', 'Customer', 'Email', 'Items', 'Total', 'Status', 'Date'].join(','),
      ...filteredOrders.map(order => [
        order.orderNumber,
        `"${order.user?.name || 'N/A'}"`,
        order.user?.email || 'N/A',
        order.items?.length || 0,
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
    toast.success('Orders exported successfully')
  }

  const orderColumns: Column<any>[] = [
    {
      key: 'orderNumber',
      label: 'Order #',
      sortable: true,
      render: (order) => (
        <span className="font-mono text-sm font-semibold text-primary-600 dark:text-primary-400">
          {order.orderNumber}
        </span>
      ),
    },
    {
      key: 'user',
      label: 'Customer',
      sortable: true,
      render: (order) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
            {order.user?.name?.charAt(0).toUpperCase() || 'N'}
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">{order.user?.name || 'N/A'}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{order.user?.email || ''}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'items',
      label: 'Items',
      sortable: true,
      render: (order) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {order.items?.length || 0} items
        </span>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      sortable: true,
      render: (order) => (
        <span className="font-semibold text-gray-900 dark:text-white">
          {formatCurrency(order.total)}
        </span>
      ),
    },
    {
      key: 'orderStatus',
      label: 'Status',
      sortable: true,
      render: (order) => {
        const statusConfig: Record<string, { bg: string; text: string; icon: any }> = {
          delivered: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-800 dark:text-green-300', icon: CheckCircle2 },
          cancelled: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-800 dark:text-red-300', icon: XCircle },
          processing: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-800 dark:text-blue-300', icon: Clock },
          shipped: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-800 dark:text-purple-300', icon: Truck },
          pending: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-800 dark:text-yellow-300', icon: Clock },
        }
        const config = statusConfig[order.orderStatus] || statusConfig.pending
        const StatusIcon = config.icon
        
        return (
          <select
            value={order.orderStatus}
            onChange={(e) => updateOrderStatus(order._id, e.target.value)}
            disabled={updatingId === order._id}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold border-2 transition-all ${
              updatingId === order._id ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-md'
            } ${config.bg} ${config.text} border-transparent`}
            onClick={(e) => e.stopPropagation()}
          >
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        )
      },
    },
    {
      key: 'createdAt',
      label: 'Date',
      sortable: true,
      render: (order) => (
        <div>
          <p className="text-sm text-gray-900 dark:text-white">
            {new Date(order.createdAt).toLocaleDateString()}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {new Date(order.createdAt).toLocaleTimeString()}
          </p>
        </div>
      ),
    },
  ]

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
            className="px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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

      <DataTable
        data={filteredOrders}
        columns={orderColumns}
        searchable={true}
        searchPlaceholder="Search orders by order number, customer name..."
        exportable={true}
        onExport={exportOrders}
        pagination={true}
        pageSize={10}
        loading={loading}
        emptyMessage="No orders found. Orders will appear here once customers place them."
        emptyIcon={<ShoppingCart className="text-gray-400" size={48} />}
        rowActions={(order) => (
                      <Link
                        href={`/orders/${order._id}`}
                        className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium text-sm transition-colors"
            onClick={(e) => e.stopPropagation()}
                      >
                        View
                      </Link>
        )}
        onRowClick={(order) => {
          window.location.href = `/orders/${order._id}`
        }}
      />
    </div>
  )
}

