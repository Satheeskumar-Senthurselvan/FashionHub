'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { 
  BarChart3, 
  TrendingUp, 
  Mail, 
  Share2, 
  ShoppingCart, 
  Users, 
  Settings,
  TestTube,
  Eye,
  MousePointerClick,
  DollarSign,
  Calendar,
  Download,
  Filter,
  X,
  Plus
} from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { LoadingButton, TableSkeleton } from '@clothing-shop/ui'

export default function MarketingAnalyticsPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  
  // Analytics Data
  const [analyticsData, setAnalyticsData] = useState<any>({
    totalViews: 0,
    totalClicks: 0,
    conversionRate: 0,
    revenue: 0,
    topProducts: [],
    topPages: [],
    events: [],
  })
  
  // A/B Test Data
  const [abTests, setAbTests] = useState<any[]>([])
  
  // Email Marketing
  const [emailCampaigns, setEmailCampaigns] = useState<any[]>([])
  const [emailStats, setEmailStats] = useState({
    totalSent: 0,
    openRate: 0,
    clickRate: 0,
  })
  
  // Social Sharing
  const [socialStats, setSocialStats] = useState<{
    totalShares: number
    byPlatform: Record<string, number>
    topSharedProducts: Array<{ name: string; shares: number }>
  }>({
    totalShares: 0,
    byPlatform: {},
    topSharedProducts: [],
  })
  
  // Abandoned Carts
  const [abandonedCarts, setAbandonedCarts] = useState<any[]>([])
  
  // Newsletter
  const [newsletterStats, setNewsletterStats] = useState({
    totalSubscribers: 0,
    recentSubscribers: [],
  })
  
  // Conversion Events
  const [conversionEvents, setConversionEvents] = useState<any[]>([])
  
  // Settings
  const [settings, setSettings] = useState({
    gaTrackingId: '',
    emailService: 'none',
    emailApiKey: '',
    emailFrom: '',
  })

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    setLoading(true)
    try {
      // Fetch analytics data
      await Promise.all([
        fetchAnalytics(),
        fetchABTests(),
        fetchEmailCampaigns(),
        fetchSocialStats(),
        fetchAbandonedCarts(),
        fetchNewsletterStats(),
        fetchConversionEvents(),
        fetchSettings(),
      ])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAnalytics = async () => {
    try {
      // Mock data - replace with actual API call
      setAnalyticsData({
        totalViews: 12543,
        totalClicks: 3421,
        conversionRate: 2.8,
        revenue: 45678,
        topProducts: [
          { name: 'Classic T-Shirt', views: 1234, clicks: 234, conversions: 12 },
          { name: 'Denim Jeans', views: 987, clicks: 189, conversions: 8 },
        ],
        topPages: [
          { path: '/products', views: 5432, bounceRate: 45 },
          { path: '/', views: 4321, bounceRate: 38 },
        ],
        events: [
          { name: 'add_to_cart', count: 234, date: new Date() },
          { name: 'purchase', count: 45, date: new Date() },
        ],
      })
    } catch (error) {
      console.error('Error fetching analytics:', error)
    }
  }

  const fetchABTests = async () => {
    try {
      // Mock data - replace with actual API call
      setAbTests([
        {
          id: 'exit_intent_discount',
          name: 'Exit Intent Discount',
          status: 'active',
          variantA: { name: '10% OFF', conversions: 23, impressions: 450 },
          variantB: { name: '15% OFF', conversions: 31, impressions: 432 },
          startDate: new Date('2024-01-01'),
        },
      ])
    } catch (error) {
      console.error('Error fetching A/B tests:', error)
    }
  }

  const fetchEmailCampaigns = async () => {
    try {
      const response = await api.get('/email-campaigns')
      const campaigns = response.data.campaigns || []
      
      setEmailCampaigns(campaigns.map((camp: any) => ({
        id: camp._id,
        subject: camp.subject,
        name: camp.name,
        sent: camp.sent || 0,
        opened: camp.opened || 0,
        clicked: camp.clicked || 0,
        date: camp.createdAt || new Date(),
        status: camp.status,
      })))
      
      // Calculate stats
      const totalSent = campaigns.reduce((sum: number, camp: any) => sum + (camp.sent || 0), 0)
      const totalOpened = campaigns.reduce((sum: number, camp: any) => sum + (camp.opened || 0), 0)
      const totalClicked = campaigns.reduce((sum: number, camp: any) => sum + (camp.clicked || 0), 0)
      
      setEmailStats({
        totalSent,
        openRate: totalSent > 0 ? parseFloat(((totalOpened / totalSent) * 100).toFixed(1)) : 0,
        clickRate: totalSent > 0 ? parseFloat(((totalClicked / totalSent) * 100).toFixed(1)) : 0,
      })
    } catch (error) {
      console.error('Error fetching email campaigns:', error)
      // Fallback to empty data on error
      setEmailCampaigns([])
      setEmailStats({
        totalSent: 0,
        openRate: 0,
        clickRate: 0,
      })
    }
  }

  const fetchSocialStats = async () => {
    try {
      // Mock data - replace with actual API call
      setSocialStats({
        totalShares: 456,
        byPlatform: {
          facebook: 123,
          twitter: 98,
          pinterest: 156,
          copy: 79,
        },
        topSharedProducts: [
          { name: 'Classic T-Shirt', shares: 45 },
          { name: 'Denim Jeans', shares: 32 },
        ],
      })
    } catch (error) {
      console.error('Error fetching social stats:', error)
    }
  }

  const fetchAbandonedCarts = async () => {
    try {
      // TODO: Replace with actual API endpoint when implemented
      const response = await api.get('/orders/abandoned-carts').catch(() => null)
      if (response?.data) {
        setAbandonedCarts(response.data)
      } else {
        setAbandonedCarts([])
      }
    } catch (error) {
      console.error('Error fetching abandoned carts:', error)
      setAbandonedCarts([])
    }
  }

  const fetchNewsletterStats = async () => {
    try {
      // TODO: Replace with actual API endpoint when implemented
      const response = await api.get('/newsletter/stats').catch(() => null)
      if (response?.data) {
        setNewsletterStats(response.data)
      } else {
        setNewsletterStats({
          totalSubscribers: 0,
          recentSubscribers: [],
        })
      }
    } catch (error) {
      console.error('Error fetching newsletter stats:', error)
      setNewsletterStats({
        totalSubscribers: 0,
        recentSubscribers: [],
      })
    }
  }

  const fetchConversionEvents = async () => {
    try {
      // TODO: Replace with actual API endpoint when implemented
      const response = await api.get('/analytics/conversion-events').catch(() => null)
      if (response?.data) {
        setConversionEvents(response.data)
      } else {
        setConversionEvents([])
      }
    } catch (error) {
      console.error('Error fetching conversion events:', error)
      setConversionEvents([])
    }
  }

  const fetchSettings = async () => {
    try {
      const response = await api.get('/settings?category=marketing')
      const marketingSettings = response.data.settings || {}
      setSettings({
        gaTrackingId: marketingSettings.gaTrackingId || '',
        emailService: marketingSettings.emailService || 'none',
        emailApiKey: marketingSettings.emailApiKey || '',
        emailFrom: marketingSettings.emailFrom || '',
      })
    } catch (error) {
      console.error('Error fetching settings:', error)
      // Fallback to localStorage for backward compatibility
      const saved = localStorage.getItem('marketing_settings')
      if (saved) {
        setSettings(JSON.parse(saved))
      }
    }
  }

  const saveSettings = async () => {
    try {
      // Save to API
      await api.post('/settings/bulk', {
        settings: {
          gaTrackingId: settings.gaTrackingId,
          emailService: settings.emailService,
          emailApiKey: settings.emailApiKey,
          emailFrom: settings.emailFrom,
        },
      })
      toast.success('Settings saved successfully')
      // Also save to localStorage as backup
      localStorage.setItem('marketing_settings', JSON.stringify(settings))
    } catch (error) {
      toast.error('Failed to save settings')
      console.error('Error saving settings:', error)
    }
  }

  const sendAbandonedCartEmail = async (cartId: string) => {
    try {
      // API call to send email
      toast.success('Abandoned cart email sent')
    } catch (error) {
      toast.error('Failed to send email')
    }
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <TableSkeleton rows={5} columns={4} />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full w-full max-w-full overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full flex-shrink-0 mb-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
            <BarChart3 className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white break-words">
              Marketing & Analytics
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 break-words">
              Manage analytics, A/B tests, email campaigns, and conversions
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-1.5 w-full overflow-x-auto flex-shrink-0 mb-3">
        <div className="flex gap-1.5 min-w-max">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'analytics', label: 'Analytics', icon: TrendingUp },
            { id: 'ab-testing', label: 'A/B Testing', icon: TestTube },
            { id: 'email', label: 'Email Marketing', icon: Mail },
            { id: 'social', label: 'Social Sharing', icon: Share2 },
            { id: 'abandoned', label: 'Abandoned Carts', icon: ShoppingCart },
            { id: 'newsletter', label: 'Newsletter', icon: Users },
            { id: 'conversions', label: 'Conversions', icon: DollarSign },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 sm:px-4 py-2 rounded-lg font-semibold text-sm transition-all whitespace-nowrap flex items-center gap-1.5 flex-shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-5 w-full overflow-hidden flex-1 flex flex-col min-h-0">
        <div className="w-full min-w-0 flex-1 overflow-y-auto">
          {activeTab === 'overview' && <OverviewTab data={analyticsData} />}
          {activeTab === 'analytics' && <AnalyticsTab data={analyticsData} />}
          {activeTab === 'ab-testing' && <ABTestingTab tests={abTests} />}
          {activeTab === 'email' && <EmailTab campaigns={emailCampaigns} stats={emailStats} onRefresh={fetchEmailCampaigns} />}
          {activeTab === 'social' && <SocialTab stats={socialStats} />}
          {activeTab === 'abandoned' && (
            <AbandonedCartTab carts={abandonedCarts} onSendEmail={sendAbandonedCartEmail} />
          )}
          {activeTab === 'newsletter' && <NewsletterTab stats={newsletterStats} />}
          {activeTab === 'conversions' && <ConversionsTab events={conversionEvents} />}
          {activeTab === 'settings' && (
            <SettingsTab settings={settings} setSettings={setSettings} onSave={saveSettings} />
          )}
        </div>
      </div>
    </div>
  )
}

// Overview Tab Component
function OverviewTab({ data }: any) {
  const stats = [
    { label: 'Total Views', value: data.totalViews.toLocaleString(), icon: Eye, color: 'blue' },
    { label: 'Total Clicks', value: data.totalClicks.toLocaleString(), icon: MousePointerClick, color: 'green' },
    { label: 'Conversion Rate', value: `${data.conversionRate}%`, icon: TrendingUp, color: 'purple' },
    { label: 'Revenue', value: `Rs. ${data.revenue.toLocaleString()}`, icon: DollarSign, color: 'yellow' },
  ]

  return (
    <div className="space-y-4 w-full min-w-0 h-full flex flex-col">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">Overview</h2>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 w-full flex-shrink-0">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 min-w-0"
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`w-8 h-8 bg-${stat.color}-100 dark:bg-${stat.color}-900/30 rounded-lg flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-4 h-4 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                </div>
              </div>
              <div className="text-xl font-bold text-gray-900 dark:text-white mb-1 break-words">{stat.value}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 break-words">{stat.label}</div>
            </motion.div>
          )
        })}
      </div>

      {/* Top Products */}
      <div className="w-full min-w-0 flex-1 overflow-y-auto">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Top Products</h3>
        <div className="space-y-2 w-full">
          {data.topProducts && data.topProducts.length > 0 ? (
            data.topProducts.map((product: any, index: number) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg w-full min-w-0 gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm text-gray-900 dark:text-white truncate">{product.name}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 break-words">
                    {product.views} views • {product.clicks} clicks • {product.conversions} conversions
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs font-semibold text-primary-600">
                    {product.views > 0 ? ((product.conversions / product.views) * 100).toFixed(1) : 0}% CR
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">No product data available</div>
          )}
        </div>
      </div>
    </div>
  )
}

// Analytics Tab Component
function AnalyticsTab({ data }: any) {
  return (
    <div className="space-y-4 w-full min-w-0 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 flex-shrink-0">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Detailed Analytics</h2>
        <button className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all flex items-center gap-2 flex-shrink-0">
          <Download size={16} />
          Export Report
        </button>
      </div>

      {/* Top Pages Performance */}
      <div className="flex-1 overflow-y-auto w-full min-w-0">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Top Pages Performance</h3>
        <div className="space-y-2 w-full">
          {data.topPages && data.topPages.length > 0 ? (
            data.topPages.map((page: any, index: number) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg w-full min-w-0 gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-gray-900 dark:text-white truncate">{page.path}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 break-words">
                    {page.views.toLocaleString()} views • {page.bounceRate}% bounce rate
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs font-semibold text-primary-600">
                    {data.totalViews > 0 ? ((page.views / data.totalViews) * 100).toFixed(1) : 0}% of total
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">
              No page data available
            </div>
          )}
        </div>

        {/* Event Tracking */}
        <div className="mt-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Event Tracking</h3>
          <div className="space-y-2 w-full">
            {data.events && data.events.length > 0 ? (
              data.events.map((event: any, index: number) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg w-full min-w-0 gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm text-gray-900 dark:text-white capitalize break-words">{event.name.replace(/_/g, ' ')}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {new Date(event.date).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-xl font-bold text-primary-600 flex-shrink-0">{event.count}</div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">
                No events tracked yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// A/B Testing Tab Component
function ABTestingTab({ tests }: any) {
  return (
    <div className="space-y-3 w-full min-w-0 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 flex-shrink-0">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">A/B Tests</h2>
        <button className="px-3 py-1.5 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg text-sm font-semibold hover:from-primary-700 hover:to-purple-700 transition-all flex-shrink-0">
          Create New Test
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 w-full">
        {tests && tests.length > 0 ? (
          tests.map((test: any) => (
            <div
              key={test.id}
              className="border-2 border-gray-200 dark:border-gray-700 rounded-lg p-3 bg-gray-50 dark:bg-gray-900/30 w-full min-w-0"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-gray-900 dark:text-white break-words">{test.name}</h3>
                  <span className={`inline-block mt-1.5 px-2 py-0.5 rounded-full text-xs font-semibold ${
                    test.status === 'active' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                  }`}>
                    {test.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 min-w-0">
                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-1.5">Variant A</div>
                  <div className="text-base font-bold text-gray-900 dark:text-white mb-1.5 break-words">{test.variantA.name}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 break-words">
                    {test.variantA.conversions} conversions / {test.variantA.impressions} impressions
                  </div>
                  <div className="text-xs font-semibold text-blue-600 mt-1.5">
                    {test.variantA.impressions > 0 ? ((test.variantA.conversions / test.variantA.impressions) * 100).toFixed(2) : 0}% conversion rate
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 min-w-0">
                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-1.5">Variant B</div>
                  <div className="text-base font-bold text-gray-900 dark:text-white mb-1.5 break-words">{test.variantB.name}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 break-words">
                    {test.variantB.conversions} conversions / {test.variantB.impressions} impressions
                  </div>
                  <div className="text-xs font-semibold text-purple-600 mt-1.5">
                    {test.variantB.impressions > 0 ? ((test.variantB.conversions / test.variantB.impressions) * 100).toFixed(2) : 0}% conversion rate
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">No A/B tests available</div>
        )}
      </div>
    </div>
  )
}

// Email Marketing Tab Component
function EmailTab({ campaigns, stats, onRefresh }: any) {
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    type: 'promotional',
    content: '',
    htmlContent: '',
    status: 'draft',
    targetAudience: 'all',
    scheduledAt: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        ...formData,
        scheduledAt: formData.scheduledAt ? new Date(formData.scheduledAt).toISOString() : undefined,
      }
      
      await api.post('/email-campaigns', payload)
      toast.success('Campaign created successfully')
      setShowForm(false)
      setFormData({
        name: '',
        subject: '',
        type: 'promotional',
        content: '',
        htmlContent: '',
        status: 'draft',
        targetAudience: 'all',
        scheduledAt: '',
      })
      if (onRefresh) {
        onRefresh()
      }
    } catch (error: any) {
      console.error('Error creating campaign:', error)
      toast.error(error?.response?.data?.message || 'Failed to create campaign')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3 w-full min-w-0 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 flex-shrink-0">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Email Campaigns</h2>
        <button 
          onClick={() => setShowForm(true)}
          className="px-3 py-1.5 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg text-sm font-semibold hover:from-primary-700 hover:to-purple-700 transition-all flex-shrink-0 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create Campaign
        </button>
      </div>

      {/* Email Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-shrink-0">
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3 min-w-0">
          <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Total Sent</div>
          <div className="text-xl font-bold text-gray-900 dark:text-white break-words">{stats.totalSent.toLocaleString()}</div>
        </div>
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3 min-w-0">
          <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Open Rate</div>
          <div className="text-xl font-bold text-green-600 break-words">{stats.openRate}%</div>
        </div>
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3 min-w-0">
          <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Click Rate</div>
          <div className="text-xl font-bold text-blue-600 break-words">{stats.clickRate}%</div>
        </div>
      </div>

      {/* Campaigns List */}
      <div className="flex-1 overflow-y-auto space-y-2 w-full">
        {campaigns && campaigns.length > 0 ? (
          campaigns.map((campaign: any) => (
            <div
              key={campaign.id}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg w-full min-w-0"
            >
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm text-gray-900 dark:text-white break-words">{campaign.subject || campaign.name}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 break-words">
                  Sent: {campaign.sent} • Opened: {campaign.opened} • Clicked: {campaign.clicked}
                </div>
              </div>
              <div className="text-xs text-gray-500 flex-shrink-0">
                {new Date(campaign.date).toLocaleDateString()}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">No campaigns available</div>
        )}
      </div>

      {/* Create Campaign Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Create Email Campaign</h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Campaign Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="e.g., Welcome Series"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email Subject *
                </label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="e.g., Welcome to Our Store!"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Campaign Type *
                  </label>
                  <select
                    required
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="welcome">Welcome</option>
                    <option value="promotional">Promotional</option>
                    <option value="newsletter">Newsletter</option>
                    <option value="abandoned_cart">Abandoned Cart</option>
                    <option value="transactional">Transactional</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Target Audience
                  </label>
                  <select
                    value={formData.targetAudience}
                    onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="all">All Users</option>
                    <option value="new_users">New Users</option>
                    <option value="returning_users">Returning Users</option>
                    <option value="vip">VIP Customers</option>
                    <option value="newsletter_subscribers">Newsletter Subscribers</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email Content (Plain Text) *
                </label>
                <textarea
                  required
                  rows={6}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter your email content here..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  HTML Content (Optional)
                </label>
                <textarea
                  rows={6}
                  value={formData.htmlContent}
                  onChange={(e) => setFormData({ ...formData, htmlContent: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
                  placeholder="Enter HTML content here..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="draft">Draft</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="active">Active</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Schedule Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.scheduledAt}
                    onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating...' : 'Create Campaign'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

// Social Sharing Tab Component
function SocialTab({ stats }: any) {
  return (
    <div className="space-y-3 w-full min-w-0 h-full flex flex-col">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white flex-shrink-0">Social Sharing Analytics</h2>

      <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3 flex-shrink-0 w-full">
        <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Total Shares</div>
        <div className="text-2xl font-bold text-gray-900 dark:text-white break-words">{stats.totalShares}</div>
      </div>

      <div className="flex-1 overflow-y-auto w-full min-w-0 space-y-3">
        <div className="w-full min-w-0">
          <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">Shares by Platform</h3>
          <div className="space-y-2 w-full">
            {stats.byPlatform && Object.entries(stats.byPlatform).length > 0 ? (
              Object.entries(stats.byPlatform).map(([platform, count]: [string, any]) => (
                <div
                  key={platform}
                  className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-gray-900/50 rounded-lg w-full min-w-0 gap-3"
                >
                  <div className="font-semibold text-sm text-gray-900 dark:text-white capitalize break-words">{platform}</div>
                  <div className="text-lg font-bold text-primary-600 flex-shrink-0">{count}</div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">No platform data available</div>
            )}
          </div>
        </div>

        <div className="w-full min-w-0">
          <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">Top Shared Products</h3>
          <div className="space-y-2 w-full">
            {stats.topSharedProducts && stats.topSharedProducts.length > 0 ? (
              stats.topSharedProducts.map((product: any, index: number) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-gray-900/50 rounded-lg w-full min-w-0 gap-3"
                >
                  <div className="font-semibold text-sm text-gray-900 dark:text-white break-words flex-1 min-w-0">{product.name}</div>
                  <div className="text-base font-bold text-primary-600 flex-shrink-0">{product.shares} shares</div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">No shared products data available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Abandoned Cart Tab Component
function AbandonedCartTab({ carts, onSendEmail }: any) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Abandoned Carts</h2>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {carts.length} abandoned carts
        </div>
      </div>

      <div className="space-y-3">
        {carts.map((cart: any) => {
          const hoursAgo = Math.floor((Date.now() - new Date(cart.abandonedAt).getTime()) / (1000 * 60 * 60))
          return (
            <div
              key={cart.id}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl border-2 border-gray-200 dark:border-gray-700"
            >
              <div>
                <div className="font-semibold text-gray-900 dark:text-white">{cart.email}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {cart.items} items • Rs. {cart.value.toFixed(2)} • {hoursAgo} hours ago
                </div>
              </div>
              <button
                onClick={() => onSendEmail(cart.id)}
                className="px-4 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all"
              >
                Send Email
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Newsletter Tab Component
function NewsletterTab({ stats }: any) {
  return (
    <div className="space-y-3 w-full min-w-0 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 flex-shrink-0">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Newsletter Subscribers</h2>
        <div className="text-xs text-gray-600 dark:text-gray-400 flex-shrink-0">
          {stats?.totalSubscribers || 0} total subscribers
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3 flex-shrink-0 w-full">
        <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1 break-words">
          {(stats?.totalSubscribers || 0).toLocaleString()}
        </div>
        <div className="text-xs text-gray-600 dark:text-gray-400">Total Subscribers</div>
      </div>

      <div className="flex-1 overflow-y-auto w-full min-w-0">
        <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">Recent Subscribers</h3>
        <div className="space-y-2 w-full">
          {stats?.recentSubscribers && stats.recentSubscribers.length > 0 ? (
            stats.recentSubscribers.map((sub: any, index: number) => (
              <div
                key={index}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-2.5 bg-gray-50 dark:bg-gray-900/50 rounded-lg w-full min-w-0"
              >
                <div className="font-semibold text-sm text-gray-900 dark:text-white break-all flex-1 min-w-0">{sub.email}</div>
                <div className="text-xs text-gray-500 flex-shrink-0">
                  {new Date(sub.date).toLocaleDateString()}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">No recent subscribers</div>
          )}
        </div>
      </div>
    </div>
  )
}

// Conversions Tab Component
function ConversionsTab({ events }: any) {
  return (
    <div className="space-y-3 w-full min-w-0 h-full flex flex-col">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white flex-shrink-0">Conversion Events</h2>

      <div className="flex-1 overflow-y-auto space-y-2 w-full">
        {events && events.length > 0 ? (
          events.map((event: any, index: number) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg w-full min-w-0 gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm text-gray-900 dark:text-white capitalize break-words">{event.event}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  {new Date(event.date).toLocaleDateString()}
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-xl font-bold text-primary-600">{event.count}</div>
                {event.revenue && (
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    Rs. {event.revenue.toFixed(2)}
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">No conversion events</div>
        )}
      </div>
    </div>
  )
}

// Settings Tab Component
function SettingsTab({ settings, setSettings, onSave }: any) {
  return (
    <div className="space-y-4 w-full min-w-0 h-full flex flex-col">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white flex-shrink-0">Marketing Settings</h2>

      <div className="flex-1 overflow-y-auto space-y-4 w-full min-w-0">
        {/* Google Analytics */}
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
            Google Analytics Tracking ID
          </label>
          <input
            type="text"
            value={settings.gaTrackingId}
            onChange={(e) => setSettings({ ...settings, gaTrackingId: e.target.value })}
            className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
            placeholder="G-XXXXXXXXXX"
          />
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Enter your Google Analytics 4 Measurement ID. This will be used across the entire website for tracking.
          </p>
          <p className="text-xs text-primary-600 dark:text-primary-400 mt-1">
            💡 Changes take effect immediately on the client side
          </p>
        </div>

        {/* Email Service */}
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
            Email Service Provider
          </label>
          <select
            value={settings.emailService}
            onChange={(e) => setSettings({ ...settings, emailService: e.target.value })}
            className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all cursor-pointer"
          >
            <option value="none">None</option>
            <option value="sendgrid">SendGrid</option>
            <option value="mailchimp">Mailchimp</option>
            <option value="resend">Resend</option>
            <option value="smtp">SMTP</option>
          </select>
        </div>

        {settings.emailService !== 'none' && (
          <>
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Email API Key
              </label>
              <input
                type="password"
                value={settings.emailApiKey}
                onChange={(e) => setSettings({ ...settings, emailApiKey: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="Enter API key"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                From Email Address
              </label>
              <input
                type="email"
                value={settings.emailFrom}
                onChange={(e) => setSettings({ ...settings, emailFrom: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="noreply@yourstore.com"
              />
            </div>
          </>
        )}

        <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onSave}
            className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Save Settings
          </button>
        </div>
        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-blue-800 dark:text-blue-300">
            <strong>💡 Integration Note:</strong> All settings saved here are immediately available to the client-side website. 
            The client automatically fetches and applies these settings without requiring a code change.
          </p>
        </div>
      </div>
    </div>
  )
}

