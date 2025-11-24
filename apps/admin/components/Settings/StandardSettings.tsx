'use client'

import { Save, CreditCard, Palette, Moon, Sun, Mail, Truck, Receipt, DollarSign, Share2 } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

interface StandardSettingsProps {
  settings: any
  setSettings: any
  mounted: boolean
  resolvedTheme: string | undefined
  theme: string | undefined
  setTheme: any
}

export default function StandardSettings({ settings, setSettings, mounted, resolvedTheme, theme, setTheme }: StandardSettingsProps) {
  return (
    <div className="space-y-8">
      {/* General Settings */}
      <div>
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Save className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">General Settings</h2>
        </div>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Site Title
            </label>
            <input
              type="text"
              value={settings.siteTitle}
              onChange={(e) => setSettings({ ...settings, siteTitle: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
              placeholder="Your Site Title"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Site Description
            </label>
            <textarea
              value={settings.siteDescription}
              onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all resize-none"
              rows={3}
              placeholder="Brief description of your website"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Logo URL
              </label>
              <input
                type="text"
                value={settings.logo}
                onChange={(e) => setSettings({ ...settings, logo: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="https://example.com/logo.png"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Favicon URL
              </label>
              <input
                type="text"
                value={settings.favicon}
                onChange={(e) => setSettings({ ...settings, favicon: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="https://example.com/favicon.ico"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Theme Settings */}
      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Palette className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Theme Settings</h2>
        </div>
        
        <div className="space-y-4">
          {/* Dark Mode Toggle */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900/50 dark:to-gray-800/50 rounded-xl p-6 border-2 border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Dark Mode</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {mounted && resolvedTheme === 'dark' 
                    ? 'Dark mode is currently active' 
                    : 'Light mode is currently active'}
                </p>
              </div>
              {mounted && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const newTheme = resolvedTheme === 'dark' ? 'light' : 'dark'
                    setTheme(newTheme)
                    setSettings({ ...settings, darkModeEnabled: newTheme === 'dark' })
                    toast.success(`Switched to ${newTheme} mode`)
                  }}
                  className={`relative w-16 h-8 rounded-full p-1 transition-colors duration-300 ${
                    resolvedTheme === 'dark' ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <motion.div
                    className="w-6 h-6 bg-white rounded-full shadow-lg flex items-center justify-center"
                    animate={{
                      x: resolvedTheme === 'dark' ? 32 : 0,
                    }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  >
                    {resolvedTheme === 'dark' ? (
                      <Moon size={14} className="text-primary-600" />
                    ) : (
                      <Sun size={14} className="text-yellow-500" />
                    )}
                  </motion.div>
                </motion.button>
              )}
            </div>
            {!mounted && (
              <div className="w-16 h-8 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
            )}
          </div>
        </div>
      </div>

      {/* Contact Information - Simplified for now */}
      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Mail className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Contact Information</h2>
        </div>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Contact Email *
              </label>
              <input
                type="email"
                required
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="contact@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Contact Phone
              </label>
              <input
                type="tel"
                value={settings.contactPhone}
                onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="+1 234 567 8900"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Payment Methods - Simplified */}
      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Payment Methods</h2>
        </div>
        <div className="space-y-4">
          <label className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={settings.paymentMethods?.stripe || false}
              onChange={(e) => setSettings({
                ...settings,
                paymentMethods: { ...settings.paymentMethods, stripe: e.target.checked }
              })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer"
            />
            <span className="font-semibold text-gray-900 dark:text-white">Stripe</span>
          </label>
          <label className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={settings.paymentMethods?.paypal || false}
              onChange={(e) => setSettings({
                ...settings,
                paymentMethods: { ...settings.paymentMethods, paypal: e.target.checked }
              })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer"
            />
            <span className="font-semibold text-gray-900 dark:text-white">PayPal</span>
          </label>
          <label className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={settings.paymentMethods?.cod || false}
              onChange={(e) => setSettings({
                ...settings,
                paymentMethods: { ...settings.paymentMethods, cod: e.target.checked }
              })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer"
            />
            <span className="font-semibold text-gray-900 dark:text-white">Cash on Delivery</span>
          </label>
        </div>
      </div>

      {/* Shipping Settings */}
      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Truck className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Shipping Settings</h2>
        </div>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Free Shipping Threshold (Rs.)
              </label>
              <input
                type="number"
                min="0"
                value={settings.freeShippingThreshold || 0}
                onChange={(e) => setSettings({ ...settings, freeShippingThreshold: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="5000"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Default Shipping Rate (Rs.)
              </label>
              <input
                type="number"
                min="0"
                value={settings.defaultShippingRate || 0}
                onChange={(e) => setSettings({ ...settings, defaultShippingRate: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="200"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tax Settings */}
      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Receipt className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Tax Settings</h2>
        </div>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Tax Rate (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={settings.taxRate || 0}
                onChange={(e) => setSettings({ ...settings, taxRate: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Tax ID / GSTIN
              </label>
              <input
                type="text"
                value={settings.taxId || ''}
                onChange={(e) => setSettings({ ...settings, taxId: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="GSTIN123456789"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Currency Settings */}
      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Currency Settings</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Currency Code
            </label>
            <input
              type="text"
              value={settings.currency || 'LKR'}
              onChange={(e) => setSettings({ ...settings, currency: e.target.value.toUpperCase() })}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
              placeholder="LKR"
              maxLength={3}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Currency Symbol
            </label>
            <input
              type="text"
              value={settings.currencySymbol || 'Rs.'}
              onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
              placeholder="Rs."
              maxLength={5}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Symbol Position
            </label>
            <select
              value={settings.currencyPosition || 'before'}
              onChange={(e) => setSettings({ ...settings, currencyPosition: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all cursor-pointer"
            >
              <option value="before">Before (Rs. 100)</option>
              <option value="after">After (100 Rs.)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Social Media Links */}
      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Share2 className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Social Media Links</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Facebook URL
            </label>
            <input
              type="url"
              value={settings.socialMedia?.facebook || ''}
              onChange={(e) => setSettings({
                ...settings,
                socialMedia: { ...settings.socialMedia, facebook: e.target.value }
              })}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
              placeholder="https://facebook.com/yourpage"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Instagram URL
            </label>
            <input
              type="url"
              value={settings.socialMedia?.instagram || ''}
              onChange={(e) => setSettings({
                ...settings,
                socialMedia: { ...settings.socialMedia, instagram: e.target.value }
              })}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
              placeholder="https://instagram.com/yourpage"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

