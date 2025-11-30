'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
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
  Activity,
  TrendingUp,
  Megaphone,
  ChevronDown,
  ChevronRight,
  Save,
  CreditCard,
  Share2,
  Shield
} from 'lucide-react'
import toast from 'react-hot-toast'

interface NavItem {
  href: string
  label: string
  icon: any
  badge?: string | number
}

interface NavGroup {
  id: string
  label: string
  icon: any
  items: NavItem[]
  defaultOpen?: boolean
}

export default function AdminSidebar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const { logout, user, isSuperAdmin } = useAuthStore()
  
  // Helper function to compute expanded groups - memoized to avoid recreating on every render
  const computeExpandedGroups = useCallback((currentPathname: string, currentSearchParams: URLSearchParams, groups: NavGroup[]): Set<string> => {
    const groupsSet = new Set<string>()
    groups.forEach(group => {
      const hasActiveItem = group.items.some(item => {
        if (item.href === '/') return currentPathname === '/'
        const hrefPath = item.href.split('?')[0]
        const hrefTab = item.href.split('tab=')[1]
        const currentTab = currentSearchParams.get('tab')
        if (currentPathname.startsWith(hrefPath)) {
          // If href has a tab parameter, check if it matches
          if (hrefTab && currentTab) {
            return hrefTab === currentTab
          }
          // If href has tab but current doesn't, or vice versa, not active
          if (hrefTab || currentTab) {
            return false
          }
          return true
        }
        return false
      })
      if (hasActiveItem || group.defaultOpen) {
        groupsSet.add(group.id)
      }
    })
    return groupsSet
  }, [])

  // Memoize navGroups to ensure consistency and avoid recreating on every render
  const navGroups: NavGroup[] = useMemo(() => [
    {
      id: 'overview',
      label: 'Overview',
      icon: BarChart3,
      defaultOpen: true,
      items: [
        { href: '/', label: 'Dashboard', icon: Home },
        { href: '/analytics', label: 'Analytics', icon: BarChart3 },
      ],
    },
    {
      id: 'ecommerce',
      label: 'E-Commerce',
      icon: ShoppingCart,
      defaultOpen: true,
      items: [
        { href: '/products', label: 'Products', icon: Package },
        { href: '/orders', label: 'Orders', icon: ShoppingCart },
        { href: '/categories', label: 'Categories', icon: FolderTree },
        { href: '/reviews', label: 'Reviews', icon: Star },
      ],
    },
    {
      id: 'content',
      label: 'Content Management',
      icon: FileText,
      items: [
        { href: '/content', label: 'Content', icon: Layout },
        { href: '/blog', label: 'Blog', icon: FileText },
        { href: '/newsletter', label: 'Newsletter', icon: Mail },
      ],
    },
    {
      id: 'marketing',
      label: 'Marketing',
      icon: TrendingUp,
      items: [
        { href: '/marketing', label: 'Marketing Dashboard', icon: TrendingUp },
        { href: '/promotions', label: 'Promotions', icon: Megaphone },
      ],
    },
    {
      id: 'management',
      label: 'Management',
      icon: Users,
      items: [
        { href: '/users', label: 'Users', icon: Users },
        ...(isSuperAdmin() ? [{ href: '/activity-monitor', label: 'Activity Monitor', icon: Activity }] : []),
      ],
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      defaultOpen: false,
      items: [
        { href: '/settings?tab=standard', label: 'Standard Settings', icon: Save },
        { href: '/settings?tab=advanced', label: 'Advanced Settings', icon: Shield },
      ],
    },
  ], [isSuperAdmin])

  // Track if component is mounted to avoid hydration mismatch
  const [mounted, setMounted] = useState(false)
  
  // Initialize expanded groups - use defaultOpen groups initially to match server
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => {
    const defaultGroups = new Set<string>()
    navGroups.forEach(group => {
      if (group.defaultOpen) {
        defaultGroups.add(group.id)
      }
    })
    return defaultGroups
  })

  // Update expanded groups after mount and when pathname/searchParams change
  useEffect(() => {
    setMounted(true)
    if (pathname && searchParams) {
      const groups = computeExpandedGroups(pathname, searchParams, navGroups)
      setExpandedGroups(groups)
    }
  }, [pathname, searchParams, navGroups, computeExpandedGroups])

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    router.push('/login')
  }

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev)
      if (newSet.has(groupId)) {
        newSet.delete(groupId)
      } else {
        newSet.add(groupId)
      }
      return newSet
    })
  }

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
      <nav className="flex-1 overflow-y-auto p-4 space-y-1 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
        {navGroups.map((group) => {
          const GroupIcon = group.icon
          const isExpanded = expandedGroups.has(group.id)
          const hasActiveItem = group.items.some(item => {
            if (item.href === '/') return pathname === '/'
            if (!mounted || !pathname) return false
            const hrefPath = item.href.split('?')[0]
            if (pathname.startsWith(hrefPath)) {
              if (mounted && searchParams) {
                const hrefTab = item.href.split('tab=')[1]
                const currentTab = searchParams.get('tab')
                if (hrefTab && currentTab) {
                  return hrefTab === currentTab
                } else if (!hrefTab && !currentTab) {
                  return true
                }
                return false
              }
              return true
            }
            return false
          })

          return (
            <div key={group.id} className="mb-2">
              {/* Group Header */}
              <button
                onClick={() => toggleGroup(group.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                  hasActiveItem
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <GroupIcon size={16} className="flex-shrink-0" />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    {group.label}
                  </span>
                </div>
                {isExpanded ? (
                  <ChevronDown size={14} className="transition-transform" />
                ) : (
                  <ChevronRight size={14} className="transition-transform" />
                )}
              </button>

              {/* Group Items */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="ml-2 mt-1 space-y-0.5 border-l-2 border-gray-200 dark:border-gray-700 pl-3 py-1">
                      {group.items.map((item) => {
                        const ItemIcon = item.icon
                        let isActive = false
                        if (item.href === '/') {
                          isActive = pathname === '/'
                        } else if (mounted && pathname && searchParams) {
                          const hrefPath = item.href.split('?')[0]
                          const hrefTab = item.href.split('tab=')[1]
                          const currentTab = searchParams.get('tab')
                          
                          if (pathname.startsWith(hrefPath)) {
                            // If href has a tab parameter, check if it matches
                            if (hrefTab && currentTab) {
                              isActive = hrefTab === currentTab
                            } else if (!hrefTab && !currentTab) {
                              // Both don't have tab, just check path
                              isActive = true
                            } else {
                              // One has tab, one doesn't - not active
                              isActive = false
                            }
                          }
                        } else if (pathname) {
                          // Fallback for SSR: just check pathname match
                          const hrefPath = item.href.split('?')[0]
                          isActive = pathname.startsWith(hrefPath)
                        }
                        
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={`group/item flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 relative ${
                              isActive
                                ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md shadow-primary-500/30 font-medium'
                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 hover:text-primary-600 dark:hover:text-primary-400'
                            }`}
                          >
                            <ItemIcon 
                              size={18} 
                              className={`transition-transform group-hover/item:scale-110 flex-shrink-0 ${
                                isActive ? 'text-white' : ''
                              }`}
                            />
                            <span className="text-sm flex-1">{item.label}</span>
                            {item.badge && (
                              <span className={`text-xs px-2 py-0.5 rounded-full ${
                                isActive
                                  ? 'bg-white/20 text-white'
                                  : 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                              }`}>
                                {item.badge}
                              </span>
                            )}
                            {isActive && (
                              <div className="absolute right-2 w-1.5 h-1.5 bg-white rounded-full"></div>
                            )}
                          </Link>
                        )
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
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

