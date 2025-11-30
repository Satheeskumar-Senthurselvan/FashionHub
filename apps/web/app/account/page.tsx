'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import {
  User,
  ShoppingBag,
  Heart,
  MapPin,
  CreditCard,
  Bell,
  Lock,
  LogOut,
  Settings,
  Package,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Edit2,
  Trash2,
  Plus,
  Camera,
  ArrowRight
} from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingButton, LoadingSpinner, PageSkeleton } from '@clothing-shop/ui'

type TabType = 'profile' | 'orders' | 'wishlist' | 'addresses' | 'payments' | 'security' | 'notifications'

export default function AccountPage() {
  const router = useRouter()
  const { isAuthenticated, user, logout } = useAuthStore()
  const [profile, setProfile] = useState<any>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<TabType>('profile')
  const [isLoading, setIsLoading] = useState(true)
  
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
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      await Promise.all([fetchProfile(), fetchOrders()])
    } finally {
      setIsLoading(false)
    }
  }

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

  if (isLoading) {
    return <PageSkeleton />
  }

  const menuItems = [
    { id: 'profile' as TabType, label: 'Profile', icon: User },
    { id: 'orders' as TabType, label: 'Orders', icon: ShoppingBag, badge: orders.length },
    { id: 'wishlist' as TabType, label: 'Wishlist', icon: Heart },
    { id: 'addresses' as TabType, label: 'Addresses', icon: MapPin },
    { id: 'payments' as TabType, label: 'Payment Methods', icon: CreditCard },
    { id: 'security' as TabType, label: 'Security', icon: Lock },
    { id: 'notifications' as TabType, label: 'Notifications', icon: Bell },
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-purple-600 text-white">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob" />
          <div className="absolute top-40 right-10 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000" />
        </div>
        <div className="relative container mx-auto px-4 py-12 md:py-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          >
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-3">My Account</h1>
              <p className="text-lg text-white/90">
                Manage your account settings and preferences
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-lg hover:bg-white/30 transition-all shadow-lg"
            >
              <LogOut size={18} />
              Logout
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 bg-gray-50 dark:bg-gray-800 -mt-8">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Sidebar */}
            <aside className="lg:col-span-3">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden sticky top-24"
              >
                {/* User Info Card */}
                <div className="relative bg-gradient-to-br from-primary-600 to-purple-600 p-6">
                  <div className="absolute inset-0 bg-black/10" />
                  <div className="relative flex items-center gap-4">
                    <div className="relative">
                      {profile?.profileImage ? (
                        <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-white/30">
                          <Image
                            src={profile.profileImage}
                            alt={profile?.name || 'Profile'}
                            width={80}
                            height={80}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white text-3xl font-bold border-4 border-white/30">
                          {profile?.name?.charAt(0)?.toUpperCase() || user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-white text-lg truncate">
                        {profile?.name || user?.name || 'User'}
                      </h3>
                      <p className="text-sm text-white/80 truncate">
                        {profile?.email || user?.email || ''}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Navigation */}
                <nav className="p-3">
                  {menuItems.map((item, index) => {
                    const Icon = item.icon
                    const isActive = activeTab === item.id
                    return (
                      <motion.button
                        key={item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ x: 4 }}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all mb-2 ${
                          isActive
                            ? 'bg-gradient-to-r from-primary-600 to-purple-600 text-white shadow-lg font-semibold'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                        }`}
                      >
                        <Icon size={20} />
                        <span className="flex-1 text-left">{item.label}</span>
                        {item.badge !== undefined && (
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </motion.button>
                    )
                  })}
                </nav>
              </motion.div>
            </aside>

            {/* Main Content */}
            <main className="lg:col-span-9">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {activeTab === 'profile' && <ProfileTab profile={profile} onUpdate={fetchProfile} />}
                  {activeTab === 'orders' && <OrdersTab orders={orders} />}
                  {activeTab === 'wishlist' && <WishlistTab />}
                  {activeTab === 'addresses' && <AddressesTab profile={profile} onUpdate={fetchProfile} />}
                  {activeTab === 'payments' && <PaymentsTab />}
                  {activeTab === 'security' && <SecurityTab />}
                  {activeTab === 'notifications' && <NotificationsTab />}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
      </section>
    </div>
  )
}

// Profile Tab
function ProfileTab({ profile, onUpdate }: { profile: any; onUpdate: () => void }) {
  const [formData, setFormData] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    dateOfBirth: profile?.dateOfBirth || '',
    gender: profile?.gender || '',
  })
  const [profileImage, setProfileImage] = useState(profile?.profileImage || '')
  const [uploadingImage, setUploadingImage] = useState(false)

  // Helper function to format date for input field (YYYY-MM-DD)
  const formatDateForInput = (date: any): string => {
    if (!date) return ''
    if (typeof date === 'string') {
      // If it's already in YYYY-MM-DD format, return as is
      if (date.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return date
      }
      // Otherwise, try to parse it
      const parsed = new Date(date)
      if (!isNaN(parsed.getTime())) {
        return parsed.toISOString().split('T')[0]
      }
    }
    if (date instanceof Date) {
      return date.toISOString().split('T')[0]
    }
    return ''
  }

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        dateOfBirth: formatDateForInput(profile.dateOfBirth),
        gender: profile.gender || '',
      })
      setProfileImage(profile.profileImage || '')
    }
  }, [profile])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file')
      return
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB')
      return
    }

    setUploadingImage(true)
    try {
      const formData = new FormData()
      formData.append('image', file)

      const response = await api.post('/upload/profile', formData)
      const imageUrl = response.data.image.url

      // Update profile with new image
      await api.put('/users/profile', { profileImage: imageUrl })
      setProfileImage(imageUrl)
      toast.success('Profile image updated successfully!')
      onUpdate() // Refresh profile data
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to upload image')
    } finally {
      setUploadingImage(false)
      e.target.value = '' // Reset input
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      const response = await api.put('/users/profile', formData)
      toast.success('Profile updated successfully!')
      // Update local form data with response to show updated values immediately
      if (response.data) {
        setFormData({
          name: response.data.name || '',
          email: response.data.email || '',
          phone: response.data.phone || '',
          dateOfBirth: formatDateForInput(response.data.dateOfBirth),
          gender: response.data.gender || '',
        })
        if (response.data.profileImage) {
          setProfileImage(response.data.profileImage)
        }
      }
      onUpdate() // Refresh profile data
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <User className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Profile Information</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Update your personal information</p>
          </div>
        </div>
      </div>

      {/* Profile Image Section */}
      <div className="mb-8 pb-8 border-b border-gray-200 dark:border-gray-700">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
          Profile Image
        </label>
        <div className="flex items-center gap-6">
          <div className="relative">
            {profileImage ? (
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary-200 dark:border-primary-800">
                <Image
                  src={profileImage}
                  alt="Profile"
                  width={96}
                  height={96}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white text-3xl font-bold border-4 border-primary-200 dark:border-primary-800">
                {formData.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
            <label className="absolute bottom-0 right-0 w-10 h-10 bg-primary-600 hover:bg-primary-700 rounded-full flex items-center justify-center text-white cursor-pointer transition-all shadow-lg hover:scale-110">
              {uploadingImage ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <Camera size={18} />
              )}
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploadingImage}
              />
            </label>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
              Upload a profile picture
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              PNG, JPG, GIF up to 5MB
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="input"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="input"
              placeholder="john@example.com"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="input"
              placeholder="+1 (555) 123-4567"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Date of Birth
            </label>
            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
              className="input"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Gender
          </label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="input"
          >
            <option value="">Select gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
            <option value="prefer-not-to-say">Prefer not to say</option>
          </select>
        </div>

        <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
          <LoadingButton 
            type="submit" 
            isLoading={isSaving} 
            className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Save Changes
          </LoadingButton>
        </div>
      </form>
    </div>
  )
}

// Orders Tab
function OrdersTab({ orders }: { orders: any[] }) {
  const [filter, setFilter] = useState<string>('all')

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(order => order.orderStatus === filter)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle2 className="text-green-600" size={20} />
      case 'cancelled':
        return <XCircle className="text-red-600" size={20} />
      case 'processing':
      case 'shipped':
        return <Package className="text-blue-600" size={20} />
      default:
        return <Clock className="text-yellow-600" size={20} />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
      case 'processing':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
      case 'shipped':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
      default:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <ShoppingBag className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Orders</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              View and track your order history
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {['all', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                filter === status
                  ? 'bg-gradient-to-r from-primary-600 to-purple-600 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-12">
          <Package className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500 dark:text-gray-400 text-lg">No orders found</p>
          <Link href="/products" className="text-primary-600 hover:text-primary-700 mt-2 inline-block">
            Start Shopping →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <motion.div
              key={order._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-lg transition-all bg-white dark:bg-gray-800"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                <div className="flex items-center gap-4">
                  {getStatusIcon(order.orderStatus)}
                <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      Order #{order.orderNumber || order._id.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                      <Calendar size={14} />
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.orderStatus)}`}>
                  {order.orderStatus}
                </span>
                  <span className="text-lg font-bold text-gray-900 dark:text-white">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                <div className="space-y-2 mb-4">
                  {order.items?.slice(0, 3).map((item: any, index: number) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-gray-700 dark:text-gray-300">
                        {item.product?.name || 'Product'} × {item.quantity}
                      </span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                  </div>
                ))}
                  {order.items?.length > 3 && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      +{order.items.length - 3} more items
                    </p>
                  )}
              </div>
                <Link
                  href={`/orders/${order._id}`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded-lg font-medium text-sm transition-all"
                >
                  View Details
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

// Wishlist Tab
function WishlistTab() {
  const [wishlist, setWishlist] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchWishlist()
  }, [])

  const fetchWishlist = async () => {
    setIsLoading(true)
    try {
      const response = await api.get('/users/wishlist')
      setWishlist(response.data || [])
    } catch (error) {
      console.error('Error fetching wishlist:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const removeFromWishlist = async (productId: string) => {
    try {
      await api.delete(`/users/wishlist/${productId}`)
      toast.success('Removed from wishlist')
      fetchWishlist()
    } catch (error) {
      toast.error('Failed to remove item')
    }
  }

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 lg:p-8">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Heart className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Wishlist</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} saved
            </p>
          </div>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <div className="text-center py-12">
          <Heart className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500 dark:text-gray-400 text-lg">Your wishlist is empty</p>
          <Link href="/products" className="text-primary-600 hover:text-primary-700 mt-2 inline-block">
            Browse Products →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((product, index) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden hover:shadow-xl transition-all group bg-white dark:bg-gray-800"
            >
              <Link href={`/products/${product.slug || product._id}`}>
                <div className="relative h-48 bg-gray-200 dark:bg-gray-700 overflow-hidden">
                  {product.images && product.images.length > 0 ? (
                    <Image
                      src={product.images[0]?.url || product.images[0] || '/placeholder.jpg'}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-700">
                      <ShoppingBag className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                </div>
              </Link>
              <div className="p-4">
                <Link href={`/products/${product.slug || product._id}`}>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    {product.name}
                  </h3>
                </Link>
                <div className="flex justify-between items-center">
                  <span className="text-primary-600 dark:text-primary-400 font-bold text-lg">
                    {formatCurrency(product.price)}
                  </span>
                  <button
                    onClick={() => removeFromWishlist(product._id)}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Remove from wishlist"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

// Addresses Tab
function AddressesTab({ profile, onUpdate }: { profile: any; onUpdate: () => void }) {
  const [addresses, setAddresses] = useState<any[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [formData, setFormData] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    isDefault: false,
  })

  useEffect(() => {
    fetchAddresses()
  }, [])

  const fetchAddresses = async () => {
    setIsLoading(true)
    try {
      const response = await api.get('/users/addresses')
      setAddresses(response.data || [])
    } catch (error) {
      console.error('Error fetching addresses:', error)
      setAddresses([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      if (editingId) {
        // Update existing address
        await api.put(`/users/addresses/${editingId}`, formData)
        toast.success('Address updated successfully!')
      } else {
        // Add new address
        await api.post('/users/addresses', formData)
        toast.success('Address added successfully!')
      }
      setIsEditing(false)
      setEditingId(null)
      setFormData({
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
        isDefault: false,
      })
      fetchAddresses() // Refresh addresses list
      onUpdate() // Also refresh profile
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save address')
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = (address: any) => {
    setFormData({ ...address, isDefault: address.isDefault || false })
    setEditingId(address._id)
    setIsEditing(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return
    try {
      await api.delete(`/users/addresses/${id}`)
      toast.success('Address deleted successfully!')
      fetchAddresses() // Refresh addresses list
      onUpdate() // Also refresh profile
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete address')
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <MapPin className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Saved Addresses</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Manage your delivery addresses</p>
          </div>
        </div>
        <button
          onClick={() => {
            setIsEditing(true)
            setEditingId(null)
            setFormData({
              street: '',
              city: '',
              state: '',
              zipCode: '',
              country: '',
              isDefault: false,
            })
          }}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
        >
          <Plus size={18} />
          Add Address
        </button>
      </div>

      {isEditing && (
        <div className="mb-6 p-6 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            {editingId ? 'Edit Address' : 'Add New Address'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Street Address
              </label>
              <input
                type="text"
                name="street"
                value={formData.street}
                onChange={handleChange}
                className="input"
                required
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  State
                </label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  ZIP Code
                </label>
                <input
                  type="text"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Country
                </label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                name="isDefault"
                checked={formData.isDefault}
                onChange={handleChange}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                id="isDefault"
              />
              <label htmlFor="isDefault" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Set as default address
              </label>
            </div>
            <div className="flex gap-3">
              <LoadingButton 
                type="submit" 
                isLoading={isSaving} 
                className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {editingId ? 'Update Address' : 'Add Address'}
              </LoadingButton>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false)
                  setEditingId(null)
                }}
                className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {addresses.length === 0 ? (
            <div className="col-span-2 text-center py-12">
              <MapPin className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-500 dark:text-gray-400">No addresses saved</p>
            </div>
          ) : (
            addresses.map((address, index) => (
            <motion.div
              key={address._id || index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 relative bg-white dark:bg-gray-800 hover:shadow-lg transition-all"
            >
              {address.isDefault && (
                <span className="absolute top-4 right-4 px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 text-xs font-medium rounded">
                  Default
                </span>
              )}
              <div className="mb-4">
                <p className="font-medium text-gray-900 dark:text-white">{address.street}</p>
                <p className="text-gray-600 dark:text-gray-400">
                  {address.city}, {address.state} {address.zipCode}
                </p>
                <p className="text-gray-600 dark:text-gray-400">{address.country}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(address)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                >
                  <Edit2 size={16} />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(address._id)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

// Payments Tab
function PaymentsTab() {
  const [paymentMethods, setPaymentMethods] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    type: 'card',
    last4: '',
    expMonth: '',
    expYear: '',
    isDefault: false,
  })

  useEffect(() => {
    fetchPaymentMethods()
  }, [])

  const fetchPaymentMethods = async () => {
    setIsLoading(true)
    try {
      const response = await api.get('/users/payment-methods')
      setPaymentMethods(response.data || [])
    } catch (error) {
      console.error('Error fetching payment methods:', error)
      setPaymentMethods([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      await api.post('/users/payment-methods', formData)
      toast.success('Payment method added successfully!')
      setIsEditing(false)
      setFormData({
        type: 'card',
        last4: '',
        expMonth: '',
        expYear: '',
        isDefault: false,
      })
      fetchPaymentMethods()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add payment method')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this payment method?')) return
    try {
      await api.delete(`/users/payment-methods/${id}`)
      toast.success('Payment method deleted successfully!')
      fetchPaymentMethods()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete payment method')
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Payment Methods</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Manage your payment options</p>
          </div>
        </div>
        <button
          onClick={() => setIsEditing(true)}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
        >
          <Plus size={18} />
          Add Payment Method
        </button>
      </div>

      {isEditing && (
        <div className="mb-6 p-6 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Add New Payment Method</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Card Type
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="card">Credit/Debit Card</option>
                <option value="paypal">PayPal</option>
                <option value="bank">Bank Account</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Last 4 Digits
              </label>
              <input
                type="text"
                name="last4"
                value={formData.last4}
                onChange={handleChange}
                className="input"
                placeholder="1234"
                maxLength={4}
                pattern="[0-9]{4}"
                required
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Expiry Month
                </label>
                <input
                  type="text"
                  name="expMonth"
                  value={formData.expMonth}
                  onChange={handleChange}
                  className="input"
                  placeholder="12"
                  maxLength={2}
                  pattern="[0-9]{1,2}"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Expiry Year
                </label>
                <input
                  type="text"
                  name="expYear"
                  value={formData.expYear}
                  onChange={handleChange}
                  className="input"
                  placeholder="2025"
                  maxLength={4}
                  pattern="[0-9]{4}"
                  required
                />
              </div>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                name="isDefault"
                checked={formData.isDefault}
                onChange={handleChange}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                id="isDefaultPayment"
              />
              <label htmlFor="isDefaultPayment" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Set as default payment method
              </label>
            </div>
            <div className="flex gap-3">
              <LoadingButton
                type="submit"
                isLoading={isSaving}
                className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Add Payment Method
              </LoadingButton>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false)
                  setFormData({
                    type: 'card',
                    last4: '',
                    expMonth: '',
                    expYear: '',
                    isDefault: false,
                  })
                }}
                className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      ) : paymentMethods.length === 0 ? (
        <div className="text-center py-12">
          <CreditCard className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500 dark:text-gray-400">No payment methods saved</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
            Add a payment method for faster checkout
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {paymentMethods.map((method) => (
            <div
              key={method._id}
              className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 flex items-center justify-between bg-white dark:bg-gray-800"
            >
              <div className="flex items-center gap-4">
                <CreditCard size={24} className="text-gray-400" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {method.type?.charAt(0).toUpperCase() + method.type?.slice(1)} •••• {method.last4}
                    {method.isDefault && (
                      <span className="ml-2 px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 text-xs font-medium rounded">
                        Default
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Expires {method.expMonth}/{method.expYear}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(method._id)}
                className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Security Tab
function SecurityTab() {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [isChanging, setIsChanging] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    setIsChanging(true)
    try {
      await api.put('/users/change-password', {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      })
      toast.success('Password changed successfully!')
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to change password')
    } finally {
      setIsChanging(false)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Lock className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Security Settings</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Change your password and security preferences</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Current Password
          </label>
          <input
            type="password"
            name="currentPassword"
            value={formData.currentPassword}
            onChange={handleChange}
            className="input"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            New Password
          </label>
          <input
            type="password"
            name="newPassword"
            value={formData.newPassword}
            onChange={handleChange}
            className="input"
            required
            minLength={6}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Confirm New Password
          </label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            className="input"
            required
            minLength={6}
          />
        </div>
        <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
          <LoadingButton 
            type="submit" 
            isLoading={isChanging} 
            className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Change Password
          </LoadingButton>
        </div>
      </form>
    </div>
  )
}

// Notifications Tab
function NotificationsTab() {
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    smsNotifications: false,
    orderUpdates: true,
    promotions: true,
    newsletter: true,
  })
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchPreferences()
  }, [])

  const fetchPreferences = async () => {
    setIsLoading(true)
    try {
      const response = await api.get('/users/notification-preferences')
      if (response.data) {
        setPreferences({
          emailNotifications: response.data.emailNotifications ?? true,
          smsNotifications: response.data.smsNotifications ?? false,
          orderUpdates: response.data.orderUpdates ?? true,
          promotions: response.data.promotions ?? true,
          newsletter: response.data.newsletter ?? true,
        })
      }
    } catch (error) {
      console.error('Error fetching notification preferences:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggle = (key: keyof typeof preferences) => {
    setPreferences({ ...preferences, [key]: !preferences[key] })
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await api.put('/users/notification-preferences', preferences)
      toast.success('Notification preferences updated!')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update preferences')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Bell className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Notification Preferences</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Manage how you receive notifications</p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      ) : (
        <div className="space-y-6 max-w-2xl">
          {[
            { key: 'emailNotifications' as const, label: 'Email Notifications', desc: 'Receive updates via email' },
            { key: 'smsNotifications' as const, label: 'SMS Notifications', desc: 'Receive updates via text message' },
            { key: 'orderUpdates' as const, label: 'Order Updates', desc: 'Get notified about order status changes' },
            { key: 'promotions' as const, label: 'Promotions & Offers', desc: 'Receive special offers and discounts' },
            { key: 'newsletter' as const, label: 'Newsletter', desc: 'Subscribe to our monthly newsletter' },
          ].map((item) => (
          <div key={item.key} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{item.label}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{item.desc}</p>
            </div>
            <button
              onClick={() => handleToggle(item.key)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                preferences[item.key]
                  ? 'bg-primary-600'
                  : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  preferences[item.key] ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          ))}

          <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
            <LoadingButton 
              onClick={handleSave} 
              isLoading={isSaving} 
              className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Save Preferences
            </LoadingButton>
          </div>
        </div>
      )}
    </div>
  )
}
