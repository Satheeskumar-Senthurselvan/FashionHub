'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Download, ShoppingCart, CheckCircle2, XCircle, Clock, Package, Truck, 
  Filter, Search, X, DollarSign, TrendingUp, TrendingDown, BarChart3,
  AlertCircle, Calendar, CreditCard, User as UserIcon, CheckSquare, Square, Eye,
  RefreshCw, FileText, FileJson
} from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingSpinner, TableSkeleton } from '@clothing-shop/ui'
import DataTable, { Column } from '@/components/DataTable'
import type { Order, User, Product } from '@clothing-shop/types'

// Extended Order type for admin with populated fields
interface ExtendedOrder extends Omit<Order, 'user' | 'items'> {
  user?: User | { _id: string; name: string; email: string }
  items?: {
    product: Product | { _id: string; name: string; images?: any[] }
    quantity: number
    price: number
    size?: string
    color?: string
  }[]
}

interface OrderStats {
  total: number
  pending: number
  processing: number
  shipped: number
  delivered: number
  cancelled: number
  totalRevenue: number
  averageOrderValue: number
  todayOrders: number
  thisMonthRevenue: number
}

interface FilterState {
  status: 'all' | 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  paymentStatus: 'all' | 'pending' | 'paid' | 'failed'
  dateRange: { start: string; end: string }
  searchQuery: string
  minAmount: number
  maxAmount: number
}

export default function AdminOrdersPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [orders, setOrders] = useState<ExtendedOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [bulkActionLoading, setBulkActionLoading] = useState(false)
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set())
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<FilterState>({
    status: 'all',
    paymentStatus: 'all',
    dateRange: { start: '', end: '' },
    searchQuery: '',
    minAmount: 0,
    maxAmount: 1000000,
  })
  const [stats, setStats] = useState<OrderStats>({
    total: 0,
    pending: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    todayOrders: 0,
    thisMonthRevenue: 0,
  })

  // Calculate statistics from orders
  const calculateStats = useCallback((ordersData: ExtendedOrder[]): OrderStats => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1)

    return ordersData.reduce((acc, order) => {
      acc.total++
      
      // Count by status
      if (order.orderStatus === 'pending') acc.pending++
      if (order.orderStatus === 'processing') acc.processing++
      if (order.orderStatus === 'shipped') acc.shipped++
      if (order.orderStatus === 'delivered') acc.delivered++
      if (order.orderStatus === 'cancelled') acc.cancelled++
      
      // Calculate revenue (only from delivered orders)
      if (order.orderStatus === 'delivered' && order.paymentStatus === 'paid') {
        acc.totalRevenue += order.total
      }
      
      // Today's orders
      const orderDate = new Date(order.createdAt)
      if (orderDate >= today) {
        acc.todayOrders++
      }
      
      // This month's revenue
      if (orderDate >= thisMonth && order.orderStatus === 'delivered' && order.paymentStatus === 'paid') {
        acc.thisMonthRevenue += order.total
      }
      
      return acc
    }, {
      total: 0,
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      totalRevenue: 0,
      averageOrderValue: 0,
      todayOrders: 0,
      thisMonthRevenue: 0,
    })
  }, [])

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchOrders()
  }, [])

  // Update stats when orders change
  useEffect(() => {
    if (orders.length > 0) {
      const calculatedStats = calculateStats(orders)
      calculatedStats.averageOrderValue = calculatedStats.total > 0 
        ? calculatedStats.totalRevenue / calculatedStats.total 
        : 0
      setStats(calculatedStats)
    }
  }, [orders, calculateStats])

  const fetchOrders = async (retryCount = 0) => {
    try {
      setLoading(true)
      const response = await api.get('/orders', {
        params: {
          _t: Date.now(), // Cache-busting
        },
      })
      const ordersData = response.data || []
      setOrders(ordersData)
    } catch (error: any) {
      console.error('Error fetching orders:', error)
      // Retry logic for network errors
      if (retryCount < 3 && (!error.response || error.response?.status >= 500)) {
        setTimeout(() => fetchOrders(retryCount + 1), 1000 * (retryCount + 1))
      } else {
        toast.error('Failed to load orders. Please refresh the page.', {
          duration: 5000,
        })
      }
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId: string, status: string) => {
    setActionLoading(orderId)
    try {
      await api.put(`/orders/${orderId}`, { orderStatus: status })
      toast.success('✅ Order status updated successfully', {
        duration: 3000,
      })
      await fetchOrders()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update order status', {
        duration: 5000,
      })
    } finally {
      setActionLoading(null)
    }
  }

  const handleBulkStatusChange = async (status: string) => {
    if (selectedOrders.size === 0) {
      toast.error('Please select at least one order')
      return
    }

    const count = selectedOrders.size
    if (!confirm(`Update ${count} order(s) to ${status.toUpperCase()}?`)) {
      return
    }

    setBulkActionLoading(true)
    try {
      const promises = Array.from(selectedOrders).map(id =>
        api.put(`/orders/${id}`, { orderStatus: status })
      )
      
      await Promise.all(promises)
      toast.success(`✅ Successfully updated ${count} order(s)`, {
        duration: 4000,
      })
      setSelectedOrders(new Set())
      await fetchOrders()
    } catch (error: any) {
      toast.error(`Failed to update orders: ${error.response?.data?.message || error.message}`, {
        duration: 5000,
      })
    } finally {
      setBulkActionLoading(false)
    }
  }

  // Memoized filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      // Status filter
      if (filters.status !== 'all' && order.orderStatus !== filters.status) {
        return false
      }

      // Payment status filter
      if (filters.paymentStatus !== 'all' && order.paymentStatus !== filters.paymentStatus) {
        return false
      }

      // Amount range filter
      if (order.total < filters.minAmount || order.total > filters.maxAmount) {
        return false
      }

      // Date range filter
      if (filters.dateRange.start || filters.dateRange.end) {
        const orderDate = new Date(order.createdAt)
        if (filters.dateRange.start) {
          const startDate = new Date(filters.dateRange.start)
          startDate.setHours(0, 0, 0, 0)
          if (orderDate < startDate) return false
        }
        if (filters.dateRange.end) {
          const endDate = new Date(filters.dateRange.end)
          endDate.setHours(23, 59, 59, 999)
          if (orderDate > endDate) return false
        }
      }

      // Search query filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase()
        const orderNumber = order.orderNumber?.toLowerCase() || ''
        const customerName = typeof order.user === 'object' 
          ? (order.user?.name || '').toLowerCase() 
          : ''
        const customerEmail = typeof order.user === 'object' 
          ? (order.user?.email || '').toLowerCase() 
          : ''
        
        if (!orderNumber.includes(query) && 
            !customerName.includes(query) && 
            !customerEmail.includes(query)) {
          return false
        }
      }

      return true
    })
  }, [orders, filters])

  const toggleOrderSelection = (id: string) => {
    setSelectedOrders(prev => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }

  const toggleAllSelection = () => {
    if (selectedOrders.size === filteredOrders.length) {
      setSelectedOrders(new Set())
    } else {
      setSelectedOrders(new Set(filteredOrders.map(o => o._id)))
    }
  }

  const handleExport = (format: 'csv' | 'json' = 'csv') => {
    const dataToExport = filteredOrders.length > 0 ? filteredOrders : orders
    
    if (format === 'csv') {
      const csv = [
        ['Order #', 'Customer', 'Email', 'Items', 'Total', 'Status', 'Payment Status', 'Date'].join(','),
        ...dataToExport.map(order => {
          const customerName = typeof order.user === 'object' ? order.user?.name || 'N/A' : 'N/A'
          const customerEmail = typeof order.user === 'object' ? order.user?.email || 'N/A' : 'N/A'
          return [
            order.orderNumber,
            `"${customerName}"`,
            customerEmail,
            order.items?.length || 0,
            order.total,
            order.orderStatus,
            order.paymentStatus,
            new Date(order.createdAt).toLocaleDateString()
          ].join(',')
        })
      ].join('\n')
      
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `orders-${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success(`✅ Exported ${dataToExport.length} order(s) as CSV`)
    } else {
      const json = JSON.stringify(dataToExport, null, 2)
      const blob = new Blob([json], { type: 'application/json' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `orders-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success(`✅ Exported ${dataToExport.length} order(s) as JSON`)
    }
  }

  const orderColumns: Column<ExtendedOrder>[] = [
    {
      key: 'select',
      label: '',
      render: (order) => (
        <button
          onClick={(e) => {
            e.stopPropagation()
            toggleOrderSelection(order._id)
          }}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          aria-label={`Select ${order.orderNumber}`}
        >
          {selectedOrders.has(order._id) ? (
            <CheckSquare size={20} className="text-primary-600 dark:text-primary-400" />
          ) : (
            <Square size={20} className="text-gray-400" />
          )}
        </button>
      ),
    },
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
      render: (order) => {
        const customerName = typeof order.user === 'object' ? order.user?.name || 'N/A' : 'N/A'
        const customerEmail = typeof order.user === 'object' ? order.user?.email || '' : ''
        const initials = customerName.charAt(0).toUpperCase() || 'N'
        
        return (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
              {initials}
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{customerName}</p>
              {customerEmail && (
                <p className="text-xs text-gray-500 dark:text-gray-400">{customerEmail}</p>
              )}
            </div>
          </div>
        )
      },
    },
    {
      key: 'items',
      label: 'Items',
      sortable: true,
      render: (order) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}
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
        const isUpdating = actionLoading === order._id
        
        return (
          <select
            value={order.orderStatus}
            onChange={(e) => updateOrderStatus(order._id, e.target.value)}
            disabled={isUpdating}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold border-2 transition-all ${
              isUpdating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-md'
            } ${config.bg} ${config.text} border-transparent`}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Change order ${order.orderNumber} status`}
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
      key: 'paymentStatus',
      label: 'Payment',
      sortable: true,
      render: (order) => {
        const paymentConfig: Record<string, { bg: string; text: string }> = {
          paid: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-800 dark:text-green-300' },
          failed: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-800 dark:text-red-300' },
          pending: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-800 dark:text-yellow-300' },
        }
        const config = paymentConfig[order.paymentStatus] || paymentConfig.pending
        
        return (
          <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${config.bg} ${config.text}`}>
            {order.paymentStatus.toUpperCase()}
          </span>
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

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="bg-gray-200 dark:bg-gray-700 h-9 rounded w-48 animate-pulse" />
          <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-32 animate-pulse" />
        </div>
        <TableSkeleton rows={8} columns={7} />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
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
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg ${
              showFilters
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
            aria-label="Toggle filters"
          >
            <Filter size={18} />
            Filters
            {(filters.status !== 'all' || filters.paymentStatus !== 'all' || filters.searchQuery || filters.dateRange.start || filters.dateRange.end) && (
              <span className="ml-1 px-2 py-0.5 bg-primary-100 dark:bg-primary-900/30 rounded text-xs text-primary-700 dark:text-primary-300">
                Active
              </span>
            )}
          </button>
          <div className="relative">
            <button
              onClick={() => handleExport('csv')}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all shadow-md hover:shadow-lg flex items-center gap-2"
              title="Export as CSV"
              aria-label="Export orders as CSV"
            >
              <FileText size={18} />
            </button>
          </div>
          <button
            onClick={() => fetchOrders()}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all shadow-md hover:shadow-lg flex items-center gap-2"
            title="Refresh orders"
            aria-label="Refresh orders list"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* Statistics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
            </div>
            <ShoppingCart className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending</p>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.pending}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Delivered</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.delivered}</p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</p>
              <p className="text-lg font-bold text-primary-600 dark:text-primary-400">
                {formatCurrency(stats.totalRevenue)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Today&apos;s Orders</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.todayOrders}</p>
            </div>
            <Calendar className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
        </motion.div>
      </div>

      {/* Advanced Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Order Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
                  className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Payment Status</label>
                <select
                  value={filters.paymentStatus}
                  onChange={(e) => setFilters({ ...filters, paymentStatus: e.target.value as any })}
                  className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                >
                  <option value="all">All Payment Status</option>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Start Date</label>
                <input
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) => setFilters({ ...filters, dateRange: { ...filters.dateRange, start: e.target.value } })}
                  className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">End Date</label>
                <input
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) => setFilters({ ...filters, dateRange: { ...filters.dateRange, end: e.target.value } })}
                  className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Min Amount (Rs.)</label>
                <input
                  type="number"
                  min="0"
                  value={filters.minAmount}
                  onChange={(e) => setFilters({ ...filters, minAmount: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Max Amount (Rs.)</label>
                <input
                  type="number"
                  min="0"
                  value={filters.maxAmount}
                  onChange={(e) => setFilters({ ...filters, maxAmount: parseFloat(e.target.value) || 1000000 })}
                  className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={filters.searchQuery}
                    onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                    placeholder="Search by order number, customer name, or email..."
                    className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  />
                  {filters.searchQuery && (
                    <button
                      onClick={() => setFilters({ ...filters, searchQuery: '' })}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bulk Actions Toolbar */}
      {selectedOrders.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary-50 dark:bg-primary-900/20 border-2 border-primary-200 dark:border-primary-800 rounded-xl p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="font-semibold text-primary-900 dark:text-primary-100">
              {selectedOrders.size} order(s) selected
            </span>
            <button
              onClick={toggleAllSelection}
              className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
            >
              {selectedOrders.size === filteredOrders.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBulkStatusChange('processing')}
              disabled={bulkActionLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <Clock size={16} />
              Mark Processing
            </button>
            <button
              onClick={() => handleBulkStatusChange('shipped')}
              disabled={bulkActionLoading}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <Truck size={16} />
              Mark Shipped
            </button>
            <button
              onClick={() => handleBulkStatusChange('delivered')}
              disabled={bulkActionLoading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <CheckCircle2 size={16} />
              Mark Delivered
            </button>
            {bulkActionLoading && <LoadingSpinner size="sm" />}
          </div>
        </motion.div>
      )}

      <DataTable
        data={filteredOrders}
        columns={orderColumns}
        searchable={true}
        searchPlaceholder="Search orders by order number, customer name..."
        exportable={false}
        pagination={true}
        pageSize={10}
        loading={loading}
        emptyMessage="No orders found. Try adjusting your search criteria or filters."
        emptyIcon={<ShoppingCart className="text-gray-400" size={48} />}
        rowActions={(order) => (
          <Link
            href={`/orders/${order._id}`}
            className="p-2 rounded-lg transition-all shadow-sm hover:shadow-md hover:scale-105 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 flex items-center gap-2"
            onClick={(e) => e.stopPropagation()}
            aria-label={`View order ${order.orderNumber}`}
          >
            <Eye size={18} />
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
