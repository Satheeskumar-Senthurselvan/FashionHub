'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import { LoadingButton } from '@clothing-shop/ui'

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/'
  const { setAuth } = useAuthStore()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await api.post('/auth/login', {
        email: formData.email.trim(),
        password: formData.password,
      })
      
      if (response.data.token && response.data.user) {
        const { user, token } = response.data
        setAuth(user, token)
        
        // Redirect admin/staff/super_admin users to admin dashboard
        const adminRoles = ['super_admin', 'admin', 'staff']
        if (adminRoles.includes(user.role)) {
          const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3001'
          toast.success('Redirecting to admin dashboard...')
          // Use window.location for external redirect to admin dashboard
          window.location.href = adminUrl
          return
        }
        
        toast.success('Logged in successfully!')
        router.push(redirect)
      } else {
        toast.error('Invalid response from server')
      }
    } catch (error: any) {
      console.error('Login error:', error)
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          'Login failed. Please check your credentials.'
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-md p-8"
      >
        <h1 className="text-3xl font-bold mb-8 text-center">Login</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="input"
              placeholder="your@email.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              className="input"
              placeholder="••••••••"
            />
          </div>
          <LoadingButton
            type="submit"
            isLoading={isLoading}
            className="w-full btn-primary"
          >
            Login
          </LoadingButton>
        </form>
        <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          Don't have an account?{' '}
          <Link href="/register" className="text-primary-600 hover:underline">
            Register
          </Link>
        </p>
      </motion.div>
    </div>
  )
}

