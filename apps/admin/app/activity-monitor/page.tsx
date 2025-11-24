'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { 
  Activity, 
  Filter, 
  RefreshCw, 
  Download, 
  User, 
  ShoppingBag, 
  Package, 
  Settings,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react'
import { motion } from 'framer-motion'
import { TableSkeleton } from '@clothing-shop/ui'
import toast from 'react-hot-toast'

export default function ActivityMonitorPage() {
  const router = useRouter()
  const { isAuthenticated, isSuperAdmin } = useAuthStore()
  const [activities, setActivities] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [filters, setFilters] = useState({
    role: 'all',
    action: 'all',
    entityType: 'all',
    dateRange: '24h',
  })
  const [stats, setStats] = useState<any>(null)

  const fetchActivities = useCallback(async () => {
    try {
      const params: any = {
        limit: 100,
      }
      
      if (filters.role !== 'all') {
        // We'll filter by role on the frontend for now
      }
      if (filters.action !== 'all') {
        params.action = filters.action
      }
      if (filters.entityType !== 'all') {
        params.entityType = filters.entityType
      }
      
      // Date range
      if (filters.dateRange === '24h') {
        const yesterday = new Date()
        yesterday.setHours(yesterday.getHours() - 24)
        params.startDate = yesterday.toISOString()
      } else if (filters.dateRange === '7d') {
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        params.startDate = weekAgo.toISOString()
      } else if (filters.dateRange === '30d') {
        const monthAgo = new Date()
        monthAgo.setDate(monthAgo.getDate() - 30)
        params.startDate = monthAgo.toISOString()
      }
      
      const response = await api.get('/activities', { params })
      let activitiesData = response.data.activities || []
      
      // Filter by role on frontend
      if (filters.role !== 'all') {
        activitiesData = activitiesData.filter((activity: any) => 
          activity.user?.role === filters.role
        )
      }
      
      setActivities(activitiesData)
    } catch (error) {
      console.error('Error fetching activities:', error)
      toast.error('Failed to load activities')
    } finally {
      setLoading(false)
    }
  }, [filters.role, filters.action, filters.entityType, filters.dateRange])

  const fetchStats = useCallback(async () => {
    try {
      const response = await api.get('/activities/stats')
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated() || !isSuperAdmin()) {
      router.push('/login')
      return
    }
    fetchActivities()
    fetchStats()
    
    // Auto-refresh every 10 seconds if enabled
    let interval: NodeJS.Timeout | null = null
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchActivities()
        fetchStats()
      }, 10000) // 10 seconds
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [autoRefresh, fetchActivities, fetchStats, isAuthenticated, isSuperAdmin, router])

  const getActivityIcon = (action: string) => {
    if (action.includes('created')) return <CheckCircle size={16} className="text-green-600" />
    if (action.includes('updated')) return <Settings size={16} className="text-blue-600" />
    if (action.includes('deleted')) return <XCircle size={16} className="text-red-600" />
    if (action.includes('login')) return <User size={16} className="text-purple-600" />
    if (action.includes('order')) return <ShoppingBag size={16} className="text-orange-600" />
    return <Activity size={16} className="text-gray-600" />
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      case 'admin':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'staff':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'customer':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
    }
  }

  const formatTimeAgo = (date: string) => {
    const now = new Date()
    const activityDate = new Date(date)
    const diffInSeconds = Math.floor((now.getTime() - activityDate.getTime()) / 1000)
    
    if (diffInSeconds < 60) return `${diffInSeconds}s ago`
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    return `${Math.floor(diffInSeconds / 86400)}d ago`
  }

  const exportActivities = () => {
    const csv = [
      ['Time', 'User', 'Role', 'Action', 'Entity', 'Description', 'IP Address'].join(','),
      ...activities.map(activity => [
        new Date(activity.createdAt).toISOString(),
        activity.user?.name || 'System',
        activity.user?.role || 'N/A',
        activity.action,
        activity.entityType,
        activity.description,
        activity.ipAddress || 'N/A',
      ].join(','))
    ].join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `activity-log-${new Date().toISOString()}.csv`
    a.click()
    toast.success('Activity log exported')
  }

  // Group activities by user role for stats
  const activitiesByRole = {
    super_admin: activities.filter(a => a.user?.role === 'super_admin').length,
    admin: activities.filter(a => a.user?.role === 'admin').length,
    staff: activities.filter(a => a.user?.role === 'staff').length,
    customer: activities.filter(a => a.user?.role === 'customer').length,
  }

  if (loading && activities.length === 0) {
    return (
      <div className="space-y-8">
        <TableSkeleton rows={10} columns={6} />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
            <Activity className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div className="min-w-0">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Activity Monitor</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Real-time tracking of all user activities across the platform
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap ${
              autoRefresh
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
            }`}
          >
            <RefreshCw size={18} className={autoRefresh ? 'animate-spin' : ''} />
            {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
          </button>
          <button
            onClick={fetchActivities}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all flex items-center gap-2"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
          <button
            onClick={exportActivities}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all flex items-center gap-2"
          >
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Activities</h3>
            <Activity className="text-primary-600" size={20} />
          </div>
          <p className="text-3xl font-bold">{activities.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Super Admins</h3>
            <User className="text-purple-600" size={20} />
          </div>
          <p className="text-3xl font-bold text-purple-600">{activitiesByRole.super_admin}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Admins</h3>
            <User className="text-blue-600" size={20} />
          </div>
          <p className="text-3xl font-bold text-blue-600">{activitiesByRole.admin}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Staff</h3>
            <User className="text-green-600" size={20} />
          </div>
          <p className="text-3xl font-bold text-green-600">{activitiesByRole.staff}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter size={18} />
            <span className="font-medium">Filters:</span>
          </div>
          
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="input"
          >
                <option value="all">All Roles</option>
                <option value="super_admin">Super Admin</option>
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
                <option value="customer">Customer</option>
              </select>

          <select
            value={filters.action}
            onChange={(e) => setFilters({ ...filters, action: e.target.value })}
            className="input"
          >
            <option value="all">All Actions</option>
            <option value="login">Logins</option>
            <option value="login.failed">Failed Logins</option>
            <option value="user.role_changed">Role Changes</option>
            <option value="user.deleted">User Deletions</option>
            <option value="product.created">Product Created</option>
            <option value="order.created">Order Created</option>
          </select>

          <select
            value={filters.entityType}
            onChange={(e) => setFilters({ ...filters, entityType: e.target.value })}
            className="input"
          >
            <option value="all">All Entities</option>
            <option value="user">Users</option>
            <option value="product">Products</option>
            <option value="order">Orders</option>
            <option value="auth">Authentication</option>
          </select>

          <select
            value={filters.dateRange}
            onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
            className="input"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      {/* Activities Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100 dark:bg-gray-700">
            <tr>
              <th className="text-left p-4">Time</th>
              <th className="text-left p-4">User</th>
              <th className="text-left p-4 hidden md:table-cell">Role</th>
              <th className="text-left p-4 hidden lg:table-cell">Action</th>
              <th className="text-left p-4">Description</th>
              <th className="text-left p-4 hidden xl:table-cell">IP Address</th>
            </tr>
          </thead>
          <tbody>
            {activities.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  No activities found
                </td>
              </tr>
            ) : (
              activities.map((activity) => (
                <motion.tr
                  key={activity._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <td className="p-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {formatTimeAgo(activity.createdAt)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {new Date(activity.createdAt).toLocaleString()}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 min-w-0">
                      {activity.user ? (
                        <>
                          <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center flex-shrink-0">
                            <User size={16} className="text-primary-600 dark:text-primary-400" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-medium text-sm truncate">{activity.user.name}</div>
                            <div className="text-xs text-gray-500 truncate">{activity.user.email}</div>
                            <div className="md:hidden mt-1">
                              {activity.user?.role && (
                                <span className={`px-2 py-1 rounded text-xs font-medium ${getRoleBadgeColor(activity.user.role)}`}>
                                  {activity.user.role.replace('_', ' ').toUpperCase()}
                                </span>
                              )}
                            </div>
                          </div>
                        </>
                      ) : (
                        <span className="text-gray-500 italic text-sm">System / Unknown</span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 hidden md:table-cell">
                    {activity.user?.role ? (
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getRoleBadgeColor(activity.user.role)}`}>
                        {activity.user.role.replace('_', ' ').toUpperCase()}
                      </span>
                    ) : (
                      <span className="text-gray-500">-</span>
                    )}
                  </td>
                  <td className="p-4 hidden lg:table-cell">
                    <div className="flex items-center gap-2">
                      {getActivityIcon(activity.action)}
                      <span className="text-sm font-mono truncate max-w-[120px]" title={activity.action}>
                        {activity.action.split('.').pop()}
                      </span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-sm">
                      <div className="font-medium break-words">{activity.description}</div>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {activity.entityType && (
                          <span className="text-xs text-gray-500">
                            {activity.entityType} {activity.entityId ? `#${activity.entityId.slice(-6)}` : ''}
                          </span>
                        )}
                        <span className="lg:hidden text-xs text-gray-500">
                          • {activity.action.split('.').pop()}
                        </span>
                        {activity.ipAddress && (
                          <span className="xl:hidden text-xs text-gray-500 font-mono">
                            • {activity.ipAddress}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 hidden xl:table-cell">
                    <div className="text-sm font-mono text-gray-600 dark:text-gray-400">
                      {activity.ipAddress || '-'}
                    </div>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {autoRefresh && (
        <div className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Auto-refreshing every 10 seconds
          </div>
        </div>
      )}
    </div>
  )
}

