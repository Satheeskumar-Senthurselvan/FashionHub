'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { useRouter } from 'next/navigation'
import { 
  LogOut, 
  Home, 
  Package, 
  ShoppingCart, 
  Users, 
  FolderTree, 
  FileText, 
  Star, 
  BarChart3, 
  Mail, 
  Settings,
  Layout,
  Activity
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { logout, user, isSuperAdmin } = useAuthStore()

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    router.push('/login')
  }

  const navItems = [
    { href: '/', label: 'Dashboard', icon: Home },
    { href: '/products', label: 'Products', icon: Package },
    { href: '/orders', label: 'Orders', icon: ShoppingCart },
    { href: '/users', label: 'Users', icon: Users },
    { href: '/categories', label: 'Categories', icon: FolderTree },
    { href: '/content', label: 'Content', icon: Layout },
    { href: '/blog', label: 'Blog', icon: FileText },
    { href: '/reviews', label: 'Reviews', icon: Star },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    ...(isSuperAdmin() ? [{ href: '/activity-monitor', label: 'Activity Monitor', icon: Activity }] : []),
    { href: '/newsletter', label: 'Newsletter', icon: Mail },
    { href: '/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col z-40 shadow-lg">
      {/* Logo/Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-700 dark:to-primary-800">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg group-hover:bg-white/30 transition-all">
            <Home className="text-white" size={22} />
          </div>
          <div>
            <span className="text-lg font-bold text-white block">
              Admin Panel
            </span>
            <span className="text-xs text-primary-100 font-medium">
              Dashboard
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
        {navItems.map((item, index) => {
          const Icon = item.icon
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative ${
                isActive
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30 font-semibold'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 hover:text-primary-600 dark:hover:text-primary-400'
              }`}
            >
              <Icon 
                size={20} 
                className={`transition-transform group-hover:scale-110 ${isActive ? 'text-white' : ''}`}
              />
              <span className="text-sm">{item.label}</span>
              {isActive && (
                <div className="absolute right-2 w-1.5 h-1.5 bg-white rounded-full"></div>
              )}
            </Link>
          )
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="mb-3 px-4 py-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-md">
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {user?.name || 'Admin'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {user?.role?.replace('_', ' ').toUpperCase() || 'ADMIN'}
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate px-1">
            {user?.email}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-md hover:shadow-lg transition-all duration-200 font-medium"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}

