'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import api from '@/lib/api'
import { Download, TrendingUp } from 'lucide-react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

export default function AdminAnalyticsPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [stats, setStats] = useState<any>(null)
  const [topProducts, setTopProducts] = useState<any[]>([])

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
    } catch (error) {
      console.error('Error fetching analytics:', error)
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
          <p className="text-3xl font-bold">${stats.stats.revenue.toFixed(2)}</p>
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
                <span className="font-semibold">${product.price.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
          <p className="text-gray-600 dark:text-gray-400">Activity tracking coming soon...</p>
        </div>
      </div>
    </div>
  )
}

