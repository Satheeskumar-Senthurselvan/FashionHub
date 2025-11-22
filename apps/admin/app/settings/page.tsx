'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingButton } from '@clothing-shop/ui'

export default function AdminSettingsPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [isSaving, setIsSaving] = useState(false)
  const [settings, setSettings] = useState({
    siteTitle: 'FashionHub',
    siteDescription: 'Your one-stop shop for modern fashion',
    logo: '',
    favicon: '',
    darkModeEnabled: true,
    paymentMethods: {
      stripe: true,
      paypal: true,
      cod: true,
    },
  })

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await api.get('/content/site-settings')
      if (response.data?.data) {
        setSettings({ ...settings, ...response.data.data })
      }
    } catch (error) {
      // Settings don't exist yet, use defaults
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

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Save className="w-6 h-6 text-primary-600 dark:text-primary-400" />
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

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">General Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Site Title</label>
              <input
                type="text"
                value={settings.siteTitle}
                onChange={(e) => setSettings({ ...settings, siteTitle: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Site Description</label>
              <textarea
                value={settings.siteDescription}
                onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
                className="input"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Logo URL</label>
              <input
                type="text"
                value={settings.logo}
                onChange={(e) => setSettings({ ...settings, logo: e.target.value })}
                className="input"
                placeholder="https://example.com/logo.png"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Favicon URL</label>
              <input
                type="text"
                value={settings.favicon}
                onChange={(e) => setSettings({ ...settings, favicon: e.target.value })}
                className="input"
                placeholder="https://example.com/favicon.ico"
              />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">Theme Settings</h2>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.darkModeEnabled}
              onChange={(e) => setSettings({ ...settings, darkModeEnabled: e.target.checked })}
            />
            Enable Dark Mode Toggle
          </label>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">Payment Methods</h2>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.paymentMethods.stripe}
                onChange={(e) => setSettings({
                  ...settings,
                  paymentMethods: { ...settings.paymentMethods, stripe: e.target.checked }
                })}
              />
              Stripe
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.paymentMethods.paypal}
                onChange={(e) => setSettings({
                  ...settings,
                  paymentMethods: { ...settings.paymentMethods, paypal: e.target.checked }
                })}
              />
              PayPal
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.paymentMethods.cod}
                onChange={(e) => setSettings({
                  ...settings,
                  paymentMethods: { ...settings.paymentMethods, cod: e.target.checked }
                })}
              />
              Cash on Delivery
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}

