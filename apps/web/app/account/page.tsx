'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { LogOut } from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingSpinner } from '@clothing-shop/ui'
import { LoadingButton } from '@clothing-shop/ui'

export default function AccountPage() {
  const router = useRouter()
  const { isAuthenticated, user, logout } = useAuthStore()
  const [profile, setProfile] = useState<any>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'wishlist'>('profile')
  
  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully!')
    router.push('/')
  }

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login')
      return
    }
    fetchProfile()
    fetchOrders()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await api.get('/users/profile')
      setProfile(response.data)
    } catch (error) {
      console.error('Error fetching profile:', error)
    }
  }

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders/my-orders')
      setOrders(response.data || [])
    } catch (error) {
      console.error('Error fetching orders:', error)
    }
  }

  if (!isAuthenticated()) {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">My Account</h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
      <div className="grid md:grid-cols-4 gap-8">
        <aside>
          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full text-left px-4 py-2 rounded-lg ${
                activeTab === 'profile'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800'
              }`}
            >
              Profile
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full text-left px-4 py-2 rounded-lg ${
                activeTab === 'orders'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800'
              }`}
            >
              Orders
            </button>
            <button
              onClick={() => setActiveTab('wishlist')}
              className={`w-full text-left px-4 py-2 rounded-lg ${
                activeTab === 'wishlist'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800'
              }`}
            >
              Wishlist
            </button>
          </nav>
        </aside>
        <main className="md:col-span-3">
          {activeTab === 'profile' && <ProfileTab profile={profile} />}
          {activeTab === 'orders' && <OrdersTab orders={orders} />}
          {activeTab === 'wishlist' && <WishlistTab />}
        </main>
      </div>
    </div>
  )
}

function ProfileTab({ profile }: { profile: any }) {
  const [formData, setFormData] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    address: profile?.address || {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
    },
  })

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        address: profile.address || {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: '',
        },
      })
    }
  }, [profile])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    if (name.startsWith('address.')) {
      const field = name.split('.')[1]
      setFormData({
        ...formData,
        address: { ...formData.address, [field]: value },
      })
    } else {
      setFormData({ ...formData, [name]: value })
    }
  }

  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      await api.put('/users/profile', formData)
      toast.success('Profile updated successfully!')
    } catch (error) {
      toast.error('Failed to update profile')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6"
    >
      <h2 className="text-2xl font-bold mb-6">Profile Information</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="input"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="input"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Phone</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="input"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Street</label>
          <input
            type="text"
            name="address.street"
            value={formData.address.street}
            onChange={handleChange}
            className="input"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">City</label>
            <input
              type="text"
              name="address.city"
              value={formData.address.city}
              onChange={handleChange}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">State</label>
            <input
              type="text"
              name="address.state"
              value={formData.address.state}
              onChange={handleChange}
              className="input"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">ZIP Code</label>
            <input
              type="text"
              name="address.zipCode"
              value={formData.address.zipCode}
              onChange={handleChange}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Country</label>
            <input
              type="text"
              name="address.country"
              value={formData.address.country}
              onChange={handleChange}
              className="input"
            />
          </div>
        </div>
        <LoadingButton type="submit" isLoading={isSaving}>
          Update Profile
        </LoadingButton>
      </form>
    </motion.div>
  )
}

function OrdersTab({ orders }: { orders: any[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6"
    >
      <h2 className="text-2xl font-bold mb-6">My Orders</h2>
      {orders.length === 0 ? (
        <p className="text-gray-500">No orders yet</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="font-semibold">Order #{order.orderNumber}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    order.orderStatus === 'delivered'
                      ? 'bg-green-100 text-green-800'
                      : order.orderStatus === 'cancelled'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {order.orderStatus}
                </span>
              </div>
              <div className="space-y-2">
                {order.items.map((item: any, index: number) => (
                  <div key={index} className="flex justify-between">
                    <span>{item.product?.name || 'Product'} x {item.quantity}</span>
                    <span>{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t flex justify-between items-center">
                <span className="font-semibold">Total</span>
                <span className="font-bold">{formatCurrency(order.total)}</span>
              </div>
              <div className="mt-4">
                <Link
                  href={`/orders/${order._id}`}
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                >
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}

function WishlistTab() {
  const [wishlist, setWishlist] = useState<any[]>([])

  useEffect(() => {
    fetchWishlist()
  }, [])

  const fetchWishlist = async () => {
    try {
      const response = await api.get('/users/wishlist')
      setWishlist(response.data || [])
    } catch (error) {
      console.error('Error fetching wishlist:', error)
    }
  }

  const removeFromWishlist = async (productId: string) => {
    try {
      await api.delete(`/users/wishlist/${productId}`)
      fetchWishlist()
    } catch (error) {
      console.error('Error removing from wishlist:', error)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6"
    >
      <h2 className="text-2xl font-bold mb-6">My Wishlist</h2>
      {wishlist.length === 0 ? (
        <p className="text-gray-500">Your wishlist is empty</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {wishlist.map((product) => (
            <div key={product._id} className="border rounded-lg overflow-hidden">
              <Link href={`/products/${product.slug || product._id}`}>
                <div className="relative h-48 bg-gray-200" />
              </Link>
              <div className="p-4">
                <Link href={`/products/${product.slug || product._id}`}>
                  <h3 className="font-semibold mb-2">{product.name}</h3>
                </Link>
                <div className="flex justify-between items-center">
                  <span className="text-primary-600 font-bold">
                    {formatCurrency(product.price)}
                  </span>
                  <button
                    onClick={() => removeFromWishlist(product._id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}

