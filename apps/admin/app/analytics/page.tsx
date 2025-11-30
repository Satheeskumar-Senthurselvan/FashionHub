'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Download, TrendingUp, TrendingDown, Package, ShoppingCart, User, FileText, Settings, Clock, Calendar, RefreshCw, BarChart3, DollarSign, Users, ShoppingBag, Percent } from 'lucide-react'
import { motion } from 'framer-motion'
import { LoadingSpinner, StatsSkeleton, TableSkeleton } from '@clothing-shop/ui'

export default function AdminAnalyticsPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin, isSuperAdmin } = useAuthStore()
  const [stats, setStats] = useState<any>(null)
  const [topProducts, setTopProducts] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [loadingActivities, setLoadingActivities] = useState(true)
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d')
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(false)
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchAnalytics()
  }, [dateRange])

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchAnalytics()
      }, 30000) // Refresh every 30 seconds
      setRefreshInterval(interval)
      return () => {
        if (interval) clearInterval(interval)
      }
    } else {
      if (refreshInterval) {
        clearInterval(refreshInterval)
        setRefreshInterval(null)
      }
    }
  }, [autoRefresh])

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      const dashboardRes = await api.get('/admin/dashboard')
      setStats(dashboardRes.data)
      
      // Get orders for analysis
      const ordersRes = await api.get('/orders')
      const allOrders = ordersRes.data || []
      setOrders(allOrders)
      
      // Calculate date range
      const now = new Date()
      const dateFilter = getDateFilter(dateRange)
      const filteredOrders = allOrders.filter((order: any) => {
        const orderDate = new Date(order.createdAt)
        return orderDate >= dateFilter
      })
      
      // Get top products by revenue
      const productRevenue: { [key: string]: { product: any, revenue: number, orders: number } } = {}
      filteredOrders.forEach((order: any) => {
        if (order.paymentStatus === 'paid') {
          order.items?.forEach((item: any) => {
            const productId = item.product?._id || item.product
            if (productId) {
              if (!productRevenue[productId]) {
                productRevenue[productId] = {
                  product: item.product,
                  revenue: 0,
                  orders: 0
                }
              }
              productRevenue[productId].revenue += item.price * item.quantity
              productRevenue[productId].orders += 1
            }
          })
        }
      })
      
      const topProductsByRevenue = Object.values(productRevenue)
        .sort((a: any, b: any) => b.revenue - a.revenue)
        .slice(0, 10)
        .map((item: any) => ({
          ...item.product,
          revenue: item.revenue,
          orderCount: item.orders
        }))
      
      setTopProducts(topProductsByRevenue)
      
      // Fetch activities
      fetchActivities()
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDateFilter = (range: string): Date => {
    const now = new Date()
    switch (range) {
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      case '90d':
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
      default:
        return new Date(0) // All time
    }
  }

  const fetchActivities = async () => {
    setLoadingActivities(true)
    try {
      // Fetch recent activities - API automatically filters based on user role
      // Super admin sees all activities, regular admin sees activities excluding super admin actions
      const response = await api.get('/activities/recent?limit=20')
      const activitiesData = response.data || []
      
      // Additional client-side filtering to ensure no super admin activities leak through
      // This is a safety measure following industrial security standards
      const filteredActivities = isSuperAdmin() 
        ? activitiesData 
        : activitiesData.filter((activity: any) => activity.user?.role !== 'super_admin')
      
      setActivities(filteredActivities)
    } catch (error) {
      console.error('Error fetching activities:', error)
      setActivities([])
    } finally {
      setLoadingActivities(false)
    }
  }

  const calculateMetrics = () => {
    if (!orders.length) return null
    
    const dateFilter = getDateFilter(dateRange)
    const filteredOrders = orders.filter((order: any) => {
      const orderDate = new Date(order.createdAt)
      return orderDate >= dateFilter
    })
    
    const paidOrders = filteredOrders.filter((o: any) => o.paymentStatus === 'paid')
    const revenue = paidOrders.reduce((sum: number, order: any) => sum + order.total, 0)
    const avgOrderValue = paidOrders.length > 0 ? revenue / paidOrders.length : 0
    
    const statusBreakdown = {
      pending: filteredOrders.filter((o: any) => o.orderStatus === 'pending').length,
      processing: filteredOrders.filter((o: any) => o.orderStatus === 'processing').length,
      shipped: filteredOrders.filter((o: any) => o.orderStatus === 'shipped').length,
      delivered: filteredOrders.filter((o: any) => o.orderStatus === 'delivered').length,
      cancelled: filteredOrders.filter((o: any) => o.orderStatus === 'cancelled').length,
    }
    
    // Calculate daily revenue for chart
    const dailyRevenue: { [key: string]: number } = {}
    paidOrders.forEach((order: any) => {
      const date = new Date(order.createdAt).toLocaleDateString()
      dailyRevenue[date] = (dailyRevenue[date] || 0) + order.total
    })
    
    const dailyData = Object.entries(dailyRevenue)
      .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
      .slice(-30) // Last 30 days
    
    // Customer metrics
    const uniqueCustomers = new Set(filteredOrders.map((o: any) => o.user?._id || o.user).filter(Boolean))
    const newCustomers = filteredOrders.filter((order: any) => {
      const orderDate = new Date(order.createdAt)
      const userCreatedAt = order.user?.createdAt ? new Date(order.user.createdAt) : null
      if (!userCreatedAt) return false
      const daysDiff = (orderDate.getTime() - userCreatedAt.getTime()) / (1000 * 60 * 60 * 24)
      return daysDiff <= 7 // New customer if registered within 7 days of first order
    }).length
    
    return {
      revenue,
      totalOrders: filteredOrders.length,
      paidOrders: paidOrders.length,
      avgOrderValue,
      statusBreakdown,
      dailyData,
      uniqueCustomers: uniqueCustomers.size,
      newCustomers,
      conversionRate: filteredOrders.length > 0 ? (paidOrders.length / filteredOrders.length) * 100 : 0
    }
  }

  const exportReport = (format: 'json' | 'csv' = 'json') => {
    const metrics = calculateMetrics()
    const dateFilter = getDateFilter(dateRange)
    
    if (format === 'csv') {
      // Export CSV
      const csvRows = [
        ['Analytics Report', `Generated: ${new Date().toLocaleString()}`],
        ['Date Range', dateRange],
        [''],
        ['Metric', 'Value'],
        ['Total Revenue', formatCurrency(metrics?.revenue || 0)],
        ['Total Orders', metrics?.totalOrders || 0],
        ['Paid Orders', metrics?.paidOrders || 0],
        ['Average Order Value', formatCurrency(metrics?.avgOrderValue || 0)],
        ['Unique Customers', metrics?.uniqueCustomers || 0],
        ['New Customers', metrics?.newCustomers || 0],
        ['Conversion Rate', `${(metrics?.conversionRate || 0).toFixed(2)}%`],
        [''],
        ['Order Status Breakdown'],
        ['Pending', metrics?.statusBreakdown.pending || 0],
        ['Processing', metrics?.statusBreakdown.processing || 0],
        ['Shipped', metrics?.statusBreakdown.shipped || 0],
        ['Delivered', metrics?.statusBreakdown.delivered || 0],
        ['Cancelled', metrics?.statusBreakdown.cancelled || 0],
        [''],
        ['Top Products'],
        ['Product Name', 'Revenue', 'Orders'],
        ...topProducts.map(p => [p.name || 'N/A', formatCurrency(p.revenue || 0), p.orderCount || 0])
      ]
      
      const csv = csvRows.map(row => row.join(',')).join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `analytics-report-${dateRange}-${new Date().toISOString().split('T')[0]}.csv`
      a.click()
    } else {
      // Export JSON
      const report = {
        generatedAt: new Date().toISOString(),
        dateRange,
        metrics: calculateMetrics(),
        stats: stats?.stats,
        topProducts: topProducts.map(p => ({
          name: p.name,
          price: p.price,
          revenue: p.revenue || 0,
          orders: p.orderCount || 0
        })),
      }
      
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `analytics-report-${dateRange}-${new Date().toISOString().split('T')[0]}.json`
      a.click()
    }
  }

  const metrics = calculateMetrics()

  if (!stats || loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between animate-pulse">
          <div className="bg-gray-200 dark:bg-gray-700 h-9 rounded w-64" />
          <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-32" />
        </div>
        <StatsSkeleton count={4} />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Analytics & Reports</h1>
            <p className="text-gray-600 dark:text-gray-400">Comprehensive insights into your store&apos;s performance</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              autoRefresh
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
            }`}
          >
            <RefreshCw size={18} className={autoRefresh ? 'animate-spin' : ''} />
            Auto Refresh
          </button>
          <button
            onClick={() => fetchAnalytics()}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all flex items-center gap-2"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
          <div className="relative group">
            <button className="px-4 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2">
              <Download size={20} />
              Export
            </button>
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
              <button
                onClick={() => exportReport('json')}
                className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-t-lg transition-colors"
              >
                Export as JSON
              </button>
              <button
                onClick={() => exportReport('csv')}
                className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-b-lg transition-colors"
              >
                Export as CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 mb-6">
        <div className="flex items-center gap-4">
          <Calendar className="text-gray-500" size={20} />
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Date Range:</span>
          <div className="flex gap-2">
            {(['7d', '30d', '90d', 'all'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  dateRange === range
                    ? 'bg-primary-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {range === '7d' ? 'Last 7 Days' : range === '30d' ? 'Last 30 Days' : range === '90d' ? 'Last 90 Days' : 'All Time'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-green-100">Revenue</h3>
              <DollarSign size={20} />
            </div>
            <p className="text-4xl font-bold">{formatCurrency(metrics?.revenue || 0)}</p>
            <p className="text-xs text-green-100 mt-1">{dateRange === 'all' ? 'All Time' : `Last ${dateRange}`}</p>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
          <div className="relative z-10">
            <h3 className="text-sm font-medium text-blue-100 mb-2">Total Orders</h3>
            <p className="text-4xl font-bold">{metrics?.totalOrders || 0}</p>
            <p className="text-xs text-blue-100 mt-1">{metrics?.paidOrders || 0} paid</p>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
          <div className="relative z-10">
            <h3 className="text-sm font-medium text-purple-100 mb-2">Avg Order Value</h3>
            <p className="text-4xl font-bold">{formatCurrency(metrics?.avgOrderValue || 0)}</p>
            <p className="text-xs text-purple-100 mt-1">Per transaction</p>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
          <div className="relative z-10">
            <h3 className="text-sm font-medium text-orange-100 mb-2">Conversion Rate</h3>
            <p className="text-4xl font-bold">{(metrics?.conversionRate || 0).toFixed(1)}%</p>
            <p className="text-xs text-orange-100 mt-1">Paid vs Total</p>
          </div>
        </motion.div>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Users className="text-blue-600 dark:text-blue-400" size={24} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Unique Customers</h3>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{metrics?.uniqueCustomers || 0}</p>
            </div>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {metrics?.newCustomers || 0} new customers
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <ShoppingBag className="text-green-600 dark:text-green-400" size={24} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Paid Orders</h3>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{metrics?.paidOrders || 0}</p>
            </div>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {metrics?.totalOrders ? ((metrics.paidOrders / metrics.totalOrders) * 100).toFixed(1) : 0}% of total
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <BarChart3 className="text-purple-600 dark:text-purple-400" size={24} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Products</h3>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.stats.totalProducts}</p>
            </div>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {topProducts.length} top performers
          </div>
        </motion.div>
      </div>

      {/* Revenue Chart */}
      {metrics?.dailyData && metrics.dailyData.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Revenue Trend</h2>
          <div className="h-64 flex items-end gap-2">
            {metrics.dailyData.map(([date, revenue]: [string, number], index: number) => {
              const maxRevenue = Math.max(...metrics.dailyData.map(([, r]: [string, number]) => r))
              const height = maxRevenue > 0 ? (revenue / maxRevenue) * 100 : 0
              return (
                <div key={index} className="flex-1 flex flex-col items-center group">
                  <div className="w-full flex flex-col items-center justify-end h-full">
                    <div
                      className="w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t-lg transition-all hover:from-green-600 hover:to-green-500 cursor-pointer relative group"
                      style={{ height: `${height}%`, minHeight: height > 0 ? '4px' : '0' }}
                    >
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {formatCurrency(revenue)}
                        <br />
                        {date}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 transform -rotate-45 origin-left whitespace-nowrap">
                    {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Order Status Breakdown */}
      {metrics?.statusBreakdown && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Order Status Breakdown</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(metrics.statusBreakdown).map(([status, count]: [string, any]) => {
              const total = Object.values(metrics.statusBreakdown).reduce((a: number, b: number) => a + b, 0)
              const percentage = total > 0 ? (count / total) * 100 : 0
              const statusColors: { [key: string]: string } = {
                pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
                processing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
                shipped: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
                delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
                cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
              }
              return (
                <div key={status} className="text-center">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-3 ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
                    <span className="text-2xl font-bold">{count}</span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white capitalize">{status}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{percentage.toFixed(1)}%</p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Top Products by Revenue</h2>
          <div className="space-y-4">
            {topProducts.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">No product data available</p>
            ) : (
              topProducts.slice(0, 10).map((product, index) => {
                const maxRevenue = Math.max(...topProducts.map(p => p.revenue || 0))
                const percentage = maxRevenue > 0 ? ((product.revenue || 0) / maxRevenue) * 100 : 0
                return (
                  <div key={product._id || index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                          #{index + 1}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{product.name || 'Unknown Product'}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{product.orderCount || 0} orders</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900 dark:text-white">{formatCurrency(product.revenue || 0)}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{formatCurrency(product.price || 0)} each</p>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recent Activity</h2>
            <button
              onClick={fetchActivities}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              Refresh
            </button>
          </div>
          {loadingActivities ? (
            <div className="space-y-3 animate-pulse">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="bg-gray-200 dark:bg-gray-700 h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-3/4" />
                    <div className="bg-gray-200 dark:bg-gray-700 h-3 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : activities.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400 text-center py-8">
              No activities yet
            </p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {activities
                .filter((activity: any) => {
                  // Double-check: Never show super admin activities to regular admins
                  // This follows industrial security standards for activity monitoring
                  if (!isSuperAdmin() && activity.user?.role === 'super_admin') {
                    return false
                  }
                  return true
                })
                .map((activity: any) => (
                  <div
                    key={activity._id}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className={`p-2 rounded-lg ${getActivityColor(activity.action)}`}>
                      {getActivityIcon(activity.action)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {activity.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
                        <span>{activity.user?.name || 'System'}</span>
                        {activity.user?.role && activity.user.role !== 'super_admin' && (
                          <>
                            <span>•</span>
                            <span className="capitalize">{activity.user.role.replace('_', ' ')}</span>
                          </>
                        )}
                        <span>•</span>
                        <span>{formatTimeAgo(activity.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Helper function to get activity icon
function getActivityIcon(action: string) {
  const iconClass = 'w-4 h-4'
  if (action.includes('product')) {
    return <Package className={iconClass} />
  } else if (action.includes('order')) {
    return <ShoppingCart className={iconClass} />
  } else if (action.includes('user')) {
    return <User className={iconClass} />
  } else if (action.includes('blog')) {
    return <FileText className={iconClass} />
  } else if (action.includes('settings')) {
    return <Settings className={iconClass} />
  }
  return <Clock className={iconClass} />
}

// Helper function to get activity color
function getActivityColor(action: string) {
  if (action.includes('created')) {
    return 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300'
  } else if (action.includes('updated') || action.includes('changed')) {
    return 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300'
  } else if (action.includes('deleted')) {
    return 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300'
  }
  return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
}

// Helper function to format time ago
function formatTimeAgo(date: string | Date) {
  const now = new Date()
  const past = new Date(date)
  const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000)

  if (diffInSeconds < 60) {
    return 'Just now'
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60)
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600)
    return `${hours} hour${hours > 1 ? 's' : ''} ago`
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400)
    return `${days} day${days > 1 ? 's' : ''} ago`
  } else {
    return past.toLocaleDateString()
  }
}

