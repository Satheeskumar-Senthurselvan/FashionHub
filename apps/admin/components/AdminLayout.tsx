'use client'

import { useEffect } from 'react'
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

  // Protect admin routes - block customers and unauthorized users
  useEffect(() => {
    if (isLoginPage) return // Skip check on login page
    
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
  }, [isAuthenticated, isAdmin, user, pathname, router, isLoginPage])

  if (isLoginPage) {
    return <>{children}</>
  }

  // Show loading or nothing while checking authentication
  if (!isAuthenticated() || !isAdmin() || user?.role === 'customer') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Checking access...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 ml-64 h-full overflow-y-auto">
        <div className="min-h-full p-6">
          {children}
        </div>
      </main>
    </div>
  )
}

