'use client'

export const dynamic = 'force-dynamic'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import toast from 'react-hot-toast'
import { LoadingSpinner } from '@clothing-shop/ui'

export default function AuthCallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { setAuth } = useAuthStore()

  useEffect(() => {
    const token = searchParams.get('token')
    const userParam = searchParams.get('user')
    const error = searchParams.get('error')

    if (error) {
      toast.error('Authentication failed. Please try again.')
      router.push('/login')
      return
    }

    if (token && userParam) {
      try {
        const user = JSON.parse(decodeURIComponent(userParam))
        setAuth(user, token)
        
        // Redirect admin/staff/super_admin users to admin dashboard
        const adminRoles = ['super_admin', 'admin', 'staff']
        if (adminRoles.includes(user.role)) {
          const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3001'
          
          // Validate admin URL to prevent malicious redirects
          try {
            const url = new URL(adminUrl)
            // Only allow http/https protocols
            if (!['http:', 'https:'].includes(url.protocol)) {
              console.error('Invalid admin URL protocol:', url.protocol)
              toast.error('Invalid admin URL configuration')
              router.push('/')
              return
            }
            
            toast.success('Redirecting to admin dashboard...')
            window.location.href = adminUrl
            return
          } catch (error) {
            console.error('Invalid admin URL:', error)
            toast.error('Invalid admin URL configuration')
            router.push('/')
            return
          }
        }
        
        toast.success('Logged in successfully!')
        router.push('/')
      } catch (error) {
        console.error('Error parsing user data:', error)
        toast.error('Authentication failed. Please try again.')
        router.push('/login')
      }
    } else {
      toast.error('Invalid authentication response')
      router.push('/login')
    }
  }, [searchParams, router, setAuth])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-gray-600 dark:text-gray-400">Completing authentication...</p>
      </div>
    </div>
  )
}

