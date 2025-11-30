'use client'

import { Search, ShoppingBag, Star, Package, Mail, Shield } from 'lucide-react'

interface AdvancedSettingsProps {
  settings: any
  setSettings: any
}

export default function AdvancedSettings({ settings, setSettings }: AdvancedSettingsProps) {
  return (
    <div className="space-y-8">
      {/* SEO Settings */}
      <div>
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Search className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">SEO Settings</h2>
        </div>
        <div className="space-y-6">
          <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
            <input
              type="checkbox"
              checked={settings.enableSEO || false}
              onChange={(e) => setSettings({ ...settings, enableSEO: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer"
            />
            <div>
              <span className="font-semibold text-gray-900 dark:text-white">Enable SEO</span>
              <p className="text-sm text-gray-600 dark:text-gray-400">Enable SEO meta tags and optimization</p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Meta Keywords
            </label>
            <input
              type="text"
              value={settings.metaKeywords || ''}
              onChange={(e) => setSettings({ ...settings, metaKeywords: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
              placeholder="fashion, clothing, apparel, style"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Google Analytics ID
              </label>
              <input
                type="text"
                value={settings.googleAnalyticsId || ''}
                onChange={(e) => setSettings({ ...settings, googleAnalyticsId: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="G-XXXXXXXXXX"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Facebook Pixel ID
              </label>
              <input
                type="text"
                value={settings.facebookPixelId || ''}
                onChange={(e) => setSettings({ ...settings, facebookPixelId: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="123456789012345"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Orders & Reviews Settings */}
      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <ShoppingBag className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Order Settings</h2>
        </div>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Order Prefix
              </label>
              <input
                type="text"
                value={settings.orderPrefix || 'ORD'}
                onChange={(e) => setSettings({ ...settings, orderPrefix: e.target.value.toUpperCase() })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="ORD"
                maxLength={10}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Cancellation Time Limit (Hours)
              </label>
              <input
                type="number"
                min="0"
                value={settings.cancellationTimeLimit || 24}
                onChange={(e) => setSettings({ ...settings, cancellationTimeLimit: parseInt(e.target.value) || 24 })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="24"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Review Settings */}
      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Star className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Review Settings</h2>
        </div>
        <div className="space-y-6">
          <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
            <input
              type="checkbox"
              checked={settings.autoApproveReviews || false}
              onChange={(e) => setSettings({ ...settings, autoApproveReviews: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer"
            />
            <div>
              <span className="font-semibold text-gray-900 dark:text-white">Auto-Approve Reviews</span>
              <p className="text-sm text-gray-600 dark:text-gray-400">Automatically approve reviews without moderation</p>
            </div>
          </div>
        </div>
      </div>

      {/* Inventory Settings */}
      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Package className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Inventory Settings</h2>
        </div>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Low Stock Threshold
            </label>
            <input
              type="number"
              min="0"
              value={settings.lowStockThreshold || 10}
              onChange={(e) => setSettings({ ...settings, lowStockThreshold: parseInt(e.target.value) || 10 })}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
              placeholder="10"
            />
          </div>
        </div>
      </div>

      {/* Email & Notifications */}
      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Mail className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Email & Notifications</h2>
        </div>
        <div className="space-y-6">
          <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
            <input
              type="checkbox"
              checked={settings.enableEmailNotifications || false}
              onChange={(e) => setSettings({ ...settings, enableEmailNotifications: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer"
            />
            <div>
              <span className="font-semibold text-gray-900 dark:text-white">Enable Email Notifications</span>
              <p className="text-sm text-gray-600 dark:text-gray-400">Send email notifications for important events</p>
            </div>
          </div>
        </div>
      </div>

      {/* Security Settings */}
      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Security Settings</h2>
        </div>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Session Timeout (Minutes)
            </label>
            <input
              type="number"
              min="5"
              max="480"
              value={settings.sessionTimeout || 30}
              onChange={(e) => setSettings({ ...settings, sessionTimeout: parseInt(e.target.value) || 30 })}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
              placeholder="30"
            />
          </div>
          <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
            <input
              type="checkbox"
              checked={settings.requireTwoFactor || false}
              onChange={(e) => setSettings({ ...settings, requireTwoFactor: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500 cursor-pointer"
            />
            <div>
              <span className="font-semibold text-gray-900 dark:text-white">Require Two-Factor Authentication</span>
              <p className="text-sm text-gray-600 dark:text-gray-400">Require 2FA for admin accounts</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


