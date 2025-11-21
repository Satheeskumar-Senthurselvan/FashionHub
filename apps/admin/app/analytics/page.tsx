'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Download, TrendingUp, Package, ShoppingCart, User, FileText, Settings, Clock } from 'lucide-react'
import { LoadingSpinner } from '@clothing-shop/ui'

export default function AdminAnalyticsPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [stats, setStats] = useState<any>(null)
  const [topProducts, setTopProducts] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [loadingActivities, setLoadingActivities] = useState(true)

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const dashboardRes = await api.get('/admin/dashboard')
      setStats(dashboardRes.data)
      
      // Get top products (would need a separate endpoint)
      const productsRes = await api.get('/products?sort=price&order=desc&limit=10')
      setTopProducts(productsRes.data.products || [])
      
      // Fetch activities
      fetchActivities()
    } catch (error) {
      console.error('Error fetching analytics:', error)
    }
  }

  const fetchActivities = async () => {
    setLoadingActivities(true)
    try {
      const response = await api.get('/activities/recent?limit=20')
      setActivities(response.data || [])
    } catch (error) {
      console.error('Error fetching activities:', error)
    } finally {
      setLoadingActivities(false)
    }
  }

  const exportReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      stats: stats?.stats,
      topProducts: topProducts.map(p => ({ name: p.name, price: p.price, sales: 'N/A' })),
    }
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `analytics-report-${new Date().toISOString()}.json`
    a.click()
  }

  if (!stats) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingSpinner fullScreen={false} text="Loading analytics..." />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Analytics & Reports</h1>
        <button onClick={exportReport} className="btn-secondary flex items-center gap-2">
          <Download size={20} />
          Export Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</h3>
            <TrendingUp className="text-green-500" size={20} />
          </div>
          <p className="text-3xl font-bold">{formatCurrency(stats.stats.revenue)}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Total Orders</h3>
          <p className="text-3xl font-bold">{stats.stats.totalOrders}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Total Customers</h3>
          <p className="text-3xl font-bold">{stats.stats.totalUsers}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Pending Orders</h3>
          <p className="text-3xl font-bold text-yellow-600">{stats.stats.pendingOrders}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Top Products</h2>
          <div className="space-y-2">
            {topProducts.slice(0, 5).map((product, index) => (
              <div key={product._id} className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">#{index + 1} {product.name}</span>
                <span className="font-semibold">{formatCurrency(product.price)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Recent Activity</h2>
            <button
              onClick={fetchActivities}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              Refresh
            </button>
          </div>
          {loadingActivities ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner fullScreen={false} text="Loading activities..." />
            </div>
          ) : activities.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400 text-center py-8">
              No activities yet
            </p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {activities.map((activity: any) => (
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

