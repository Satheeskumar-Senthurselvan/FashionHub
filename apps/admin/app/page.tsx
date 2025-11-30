'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { LoadingSpinner, StatsSkeleton, TableSkeleton } from '@clothing-shop/ui'
import { 
  ShoppingCart, 
  Package, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Star,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle2,
  XCircle
} from 'lucide-react'
import DataTable, { Column } from '@/components/DataTable'

export default function AdminPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [stats, setStats] = useState<any>(null)
  const [activeTab, setActiveTab] = useState('dashboard')

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchDashboard()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router])

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/admin/dashboard')
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching dashboard:', error)
    }
  }

  if (!isAuthenticated() || !isAdmin()) {
    return null
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
          <ShoppingCart className="w-6 h-6 text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">Welcome back! Here&apos;s what&apos;s happening with your store today.</p>
        </div>
      </div>
      <DashboardTab stats={stats} />
    </div>
  )
}

function DashboardTab({ stats }: { stats: any }) {
  if (!stats) {
    return (
      <div className="space-y-6">
        <StatsSkeleton count={6} />
        <TableSkeleton rows={5} columns={5} />
      </div>
    )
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
          pending: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-800 dark:text-yellow-300', icon: Clock },
        }
        const config = statusConfig[order.orderStatus] || statusConfig.pending
        const StatusIcon = config.icon
        
        return (
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
            <StatusIcon size={12} />
            {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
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

  const handleExport = () => {
    // Export functionality
    console.log('Exporting orders...')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <MetricCard
          title="Total Revenue"
          value={formatCurrency(stats.stats.revenue)}
          icon={DollarSign}
          trend={{ value: 12.5, isPositive: true }}
          color="from-emerald-500 to-emerald-600"
          delay={0.1}
        />
        <MetricCard
          title="Total Orders"
          value={stats.stats.totalOrders}
          icon={ShoppingCart}
          trend={{ value: 8.2, isPositive: true }}
          color="from-blue-500 to-blue-600"
          delay={0.2}
        />
        <MetricCard
          title="Total Products"
          value={stats.stats.totalProducts}
          icon={Package}
          trend={{ value: 5.1, isPositive: true }}
          color="from-purple-500 to-purple-600"
          delay={0.3}
        />
        <MetricCard
          title="Total Users"
          value={stats.stats.totalUsers}
          icon={Users}
          trend={{ value: 15.3, isPositive: true }}
          color="from-pink-500 to-pink-600"
          delay={0.4}
        />
        <MetricCard
          title="Pending Orders"
          value={stats.stats.pendingOrders}
          icon={Clock}
          trend={{ value: 3.2, isPositive: false }}
          color="from-orange-500 to-orange-600"
          delay={0.5}
        />
        <MetricCard
          title="Total Reviews"
          value={stats.stats.totalReviews}
          icon={Star}
          trend={{ value: 22.1, isPositive: true }}
          color="from-amber-500 to-amber-600"
          delay={0.6}
        />
        <MetricCard
          title="Average Rating"
          value="4.8"
          icon={Star}
          trend={{ value: 0.3, isPositive: true }}
          color="from-yellow-500 to-yellow-600"
          delay={0.7}
        />
        <MetricCard
          title="Conversion Rate"
          value="3.2%"
          icon={TrendingUp}
          trend={{ value: 1.2, isPositive: true }}
          color="from-indigo-500 to-indigo-600"
          delay={0.8}
        />
      </div>

      {/* Recent Orders Table */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Recent Orders</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Latest customer orders</p>
          </div>
          <Link
            href="/orders"
            className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium text-sm flex items-center gap-1"
          >
            View All
            <ArrowUpRight size={16} />
          </Link>
        </div>
        <DataTable
          data={stats.recentOrders || []}
          columns={orderColumns}
          searchable={true}
          searchPlaceholder="Search orders..."
          exportable={true}
          onExport={handleExport}
          pagination={false}
          emptyMessage="No recent orders found"
          emptyIcon={<ShoppingCart className="text-gray-400" size={24} />}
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
    </motion.div>
  )
}

interface MetricCardProps {
  title: string
  value: string | number
  icon: any
  trend?: { value: number; isPositive: boolean }
  color: string
  delay: number
}

function MetricCard({ title, value, icon: Icon, trend, color, delay }: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`bg-gradient-to-br ${color} rounded-2xl shadow-lg p-6 text-white relative overflow-hidden group hover:shadow-xl transition-shadow`}
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-3 bg-white/20 backdrop-blur-sm rounded-xl group-hover:bg-white/30 transition-colors`}>
            <Icon size={24} />
          </div>
          {trend && (
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg bg-white/20 backdrop-blur-sm ${
              trend.isPositive ? 'text-green-100' : 'text-red-100'
            }`}>
              {trend.isPositive ? (
                <ArrowUpRight size={14} />
              ) : (
                <ArrowDownRight size={14} />
              )}
              <span className="text-xs font-semibold">{Math.abs(trend.value)}%</span>
            </div>
          )}
        </div>
        <p className="text-white/90 text-sm font-medium mb-1">{title}</p>
        <p className="text-3xl font-bold">{value}</p>
        {trend && (
          <p className="text-xs text-white/70 mt-2">
            {trend.isPositive ? '↑' : '↓'} {trend.isPositive ? 'Increase' : 'Decrease'} from last period
          </p>
        )}
      </div>
    </motion.div>
  )
}

