'use client'

import { useEffect, Suspense, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import AdminSidebar from './AdminSidebar'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { isAuthenticated, isAdmin, user } = useAuthStore()
  const isLoginPage = pathname === '/login'
  const [mounted, setMounted] = useState(false)

  // Mark as mounted after first render to avoid hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  // Protect admin routes - block customers and unauthorized users
  useEffect(() => {
    if (!mounted || isLoginPage) return // Skip check on login page or before mount
    
    // Check authentication and admin access
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    
    // Explicitly block customers from accessing admin system
    if (user?.role === 'customer') {
      console.warn('[Admin Access Denied] Customer attempted to access admin system:', {
        userId: user?.id,
        email: user?.email,
        role: user?.role,
        path: pathname,
      })
      router.push('/login?error=access_denied')
      return
    }
    
    // Ensure only admin roles can access (super_admin, admin, staff)
    const allowedRoles = ['super_admin', 'admin', 'staff']
    if (user?.role && !allowedRoles.includes(user.role)) {
      console.warn('[Admin Access Denied] Unauthorized role attempted to access admin system:', {
        userId: user?.id,
        email: user?.email,
        role: user?.role,
        path: pathname,
      })
      router.push('/login?error=access_denied')
      return
    }
  }, [mounted, isAuthenticated, isAdmin, user, pathname, router, isLoginPage])

  if (isLoginPage) {
    return <>{children}</>
  }

  // Show loading while checking authentication (only after mount to avoid hydration mismatch)
  // On initial render (server and first client render), show the layout structure
  // to ensure consistent HTML structure
  if (!mounted || !isAuthenticated() || !isAdmin() || user?.role === 'customer') {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
        <aside className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col z-40 shadow-lg">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-700 dark:to-primary-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg">
                <div className="w-5 h-5 bg-white/40 rounded"></div>
              </div>
              <div className="flex-1">
                <div className="h-4 bg-white/40 rounded w-24 mb-2"></div>
                <div className="h-3 bg-white/30 rounded w-16"></div>
              </div>
            </div>
          </div>
        </aside>
        <main className="flex-1 ml-64 h-full overflow-y-auto">
          <div className="min-h-full p-6 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">Checking access...</p>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <Suspense fallback={
        <aside className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col z-40 shadow-lg">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-700 dark:to-primary-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg">
                <div className="w-5 h-5 bg-white/40 rounded"></div>
              </div>
              <div className="flex-1">
                <div className="h-4 bg-white/40 rounded w-24 mb-2"></div>
                <div className="h-3 bg-white/30 rounded w-16"></div>
              </div>
            </div>
          </div>
          <nav className="flex-1 overflow-y-auto p-4">
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
              ))}
            </div>
          </nav>
        </aside>
      }>
        <AdminSidebar />
      </Suspense>
      <main className="flex-1 ml-64 h-full overflow-y-auto">
        <div className="min-h-full p-6">
          {children}
        </div>
      </main>
    </div>
  )
}

