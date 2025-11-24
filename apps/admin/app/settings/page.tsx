'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { useTheme } from 'next-themes'
import { 
  Save, 
  CreditCard, 
  Palette, 
  Moon, 
  Sun, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Truck, 
  Receipt, 
  DollarSign, 
  Share2, 
  Search, 
  ShoppingBag, 
  Star, 
  Package, 
  Shield, 
  Bell,
  Clock,
  Building2,
  Link as LinkIcon,
  Settings as SettingsIcon,
  Layers
} from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingButton } from '@clothing-shop/ui'
import { motion } from 'framer-motion'
import StandardSettings from '@/components/Settings/StandardSettings'
import AdvancedSettings from '@/components/Settings/AdvancedSettings'

function SettingsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const activeTab = searchParams.get('tab') || 'standard'
  const [settings, setSettings] = useState({
    // General
    siteTitle: 'FashionHub',
    siteDescription: 'Your one-stop shop for modern fashion',
    logo: '',
    favicon: '',
    contactEmail: '',
    contactPhone: '',
    businessAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
    },
    businessHours: {
      monday: { open: '09:00', close: '18:00', closed: false },
      tuesday: { open: '09:00', close: '18:00', closed: false },
      wednesday: { open: '09:00', close: '18:00', closed: false },
      thursday: { open: '09:00', close: '18:00', closed: false },
      friday: { open: '09:00', close: '18:00', closed: false },
      saturday: { open: '10:00', close: '16:00', closed: false },
      sunday: { open: '', close: '', closed: true },
    },
    supportEmail: '',
    
    // Theme
    darkModeEnabled: true,
    
    // Payment
    paymentMethods: {
      stripe: true,
      paypal: true,
      cod: true,
    },
    stripePublicKey: '',
    stripeSecretKey: '',
    paypalClientId: '',
    
    // Shipping
    freeShippingThreshold: 5000,
    defaultShippingRate: 200,
    shippingZones: [],
    enableShipping: true,
    
    // Tax
    taxRate: 0,
    taxIncluded: false,
    taxId: '',
    
    // Currency
    currency: 'LKR',
    currencySymbol: 'Rs.',
    currencyPosition: 'before', // before or after
    
    // Email
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPassword: '',
    smtpFromEmail: '',
    smtpFromName: '',
    enableEmailNotifications: true,
    
    // Social Media
    socialMedia: {
      facebook: '',
      instagram: '',
      twitter: '',
      youtube: '',
      linkedin: '',
      pinterest: '',
    },
    
    // SEO
    metaKeywords: '',
    googleAnalyticsId: '',
    facebookPixelId: '',
    enableSEO: true,
    
    // Orders
    orderPrefix: 'ORD',
    autoConfirmOrders: false,
    allowOrderCancellation: true,
    cancellationTimeLimit: 24, // hours
    
    // Reviews
    autoApproveReviews: false,
    requireReviewApproval: true,
    minReviewRating: 4,
    
    // Inventory
    lowStockThreshold: 10,
    outOfStockBehavior: 'hide', // hide, show, notify
    
    // Security
    sessionTimeout: 30, // minutes
    requireTwoFactor: false,
    
    // Notifications
    emailNotifications: {
      newOrder: true,
      orderStatusChange: true,
      lowStock: true,
      newReview: true,
      newUser: false,
    },
  })

  // Handle mounting to avoid hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchSettings()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await api.get('/content/site-settings')
      if (response.data?.data) {
        // Deep merge to preserve nested objects
        const fetchedData = response.data.data
        setSettings(prev => ({
          ...prev,
          ...fetchedData,
          // Deep merge nested objects
          businessAddress: { ...prev.businessAddress, ...(fetchedData.businessAddress || {}) },
          businessHours: { ...prev.businessHours, ...(fetchedData.businessHours || {}) },
          paymentMethods: { ...prev.paymentMethods, ...(fetchedData.paymentMethods || {}) },
          socialMedia: { ...prev.socialMedia, ...(fetchedData.socialMedia || {}) },
          emailNotifications: { ...prev.emailNotifications, ...(fetchedData.emailNotifications || {}) },
        }))
      }
    } catch (error) {
      // Settings don't exist yet, use defaults
      console.log('Using default settings')
    }
  }

  const saveSettings = async () => {
    setIsSaving(true)
    try {
      await api.post('/content/site-settings', { type: 'settings', data: settings })
      toast.success('Settings saved')
    } catch (error) {
      toast.error('Failed to save settings')
    } finally {
      setIsSaving(false)
    }
  }

  const setTab = (tab: string) => {
    router.push(`/settings?tab=${tab}`)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <SettingsIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Site Settings</h1>
            <p className="text-gray-600 dark:text-gray-400">Configure your website settings and preferences</p>
          </div>
        </div>
        <LoadingButton 
          onClick={saveSettings} 
          isLoading={isSaving} 
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
        >
          <Save size={20} />
          Save Settings
        </LoadingButton>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="border-b border-gray-200 dark:border-gray-700 flex">
          <button
            onClick={() => setTab('standard')}
            className={`flex-1 px-6 py-4 text-center font-semibold transition-all relative ${
              activeTab === 'standard'
                ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Save size={18} />
              <span>Standard Settings</span>
            </div>
            {activeTab === 'standard' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 dark:bg-primary-400"></div>
            )}
          </button>
          <button
            onClick={() => setTab('advanced')}
            className={`flex-1 px-6 py-4 text-center font-semibold transition-all relative ${
              activeTab === 'advanced'
                ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Shield size={18} />
              <span>Advanced Settings</span>
            </div>
            {activeTab === 'advanced' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 dark:bg-primary-400"></div>
            )}
          </button>
        </div>
      </div>

      {/* Settings Content */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8">
        {activeTab === 'standard' ? (
          <StandardSettings 
            settings={settings}
            setSettings={setSettings}
            mounted={mounted}
            resolvedTheme={resolvedTheme}
            theme={theme}
            setTheme={setTheme}
          />
        ) : (
          <AdvancedSettings
            settings={settings}
            setSettings={setSettings}
          />
        )}
      </div>
    </div>
  )
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading settings...</p>
        </div>
      </div>
    }>
      <SettingsContent />
    </Suspense>
  )
}

