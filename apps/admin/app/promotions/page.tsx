'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Plus, Edit, Archive, RotateCcw, Megaphone, Calendar, Eye, MousePointerClick, X, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { LoadingButton, TableSkeleton } from '@clothing-shop/ui'
import ImageUpload from '@/components/ImageUpload'

export default function AdminPromotionsPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [promotions, setPromotions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingPromotion, setEditingPromotion] = useState<any>(null)
  const [includeArchived, setIncludeArchived] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    // Only fetch if authenticated and admin
    if (isAuthenticated() && isAdmin()) {
      fetchPromotions()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchPromotions = async () => {
    setLoading(true)
    try {
      const response = await api.get(`/promotions?includeArchived=${includeArchived}`)
      const promotions = response.data.promotions || []
      // Ensure dates are properly formatted as Date objects and set defaults for required fields
      setPromotions(promotions.map((p: any) => ({
        ...p,
        type: p.type || 'promotion', // Ensure type has a default value
        title: p.title || 'Untitled Promotion', // Ensure title has a default value
        status: p.status || 'draft', // Ensure status has a default value
        startDate: p.startDate ? new Date(p.startDate) : null,
        endDate: p.endDate ? new Date(p.endDate) : null,
        discountValue: p.discountValue || '',
        discountType: p.discountType || 'percentage',
        minPurchase: p.minPurchase || '',
        maxDiscount: p.maxDiscount || '',
        usageLimit: p.usageLimit || '',
      })))
    } catch (error) {
      console.error('Error fetching promotions:', error)
      setPromotions([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPromotions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [includeArchived])

  const handleArchive = async (id: string, isArchived: boolean) => {
    if (!confirm(`Are you sure you want to ${isArchived ? 'unarchive' : 'archive'} this promotion?`)) {
      return
    }

    setActionLoading(id)
    try {
      const endpoint = isArchived ? `/promotions/${id}/unarchive` : `/promotions/${id}/archive`
      await api.post(endpoint)
      toast.success(`Promotion ${isArchived ? 'unarchived' : 'archived'} successfully`)
      fetchPromotions()
    } catch (error: any) {
      toast.error(error.response?.data?.message || `Failed to ${isArchived ? 'unarchive' : 'archive'} promotion`)
    } finally {
      setActionLoading(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <TableSkeleton rows={6} columns={6} />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Megaphone className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Promotion Management</h1>
            <p className="text-gray-600 dark:text-gray-400">Create banners, popups, badges, and special offers</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIncludeArchived(!includeArchived)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all ${
              includeArchived
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <Filter size={18} />
            {includeArchived ? 'Show Active Promotions' : 'Show Archived Promotions'}
          </button>
          <button
            onClick={() => {
              setEditingPromotion(null)
              setShowForm(true)
            }}
            className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
          >
            <Plus size={20} />
            Create Promotion
          </button>
        </div>
      </div>

      {showForm && (
        <PromotionForm
          promotion={editingPromotion}
          onClose={() => {
            setShowForm(false)
            setEditingPromotion(null)
          }}
          onSuccess={() => {
            setShowForm(false)
            setEditingPromotion(null)
            fetchPromotions()
          }}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {promotions.map((promotion) => (
          <motion.div
            key={promotion._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all"
          >
            {promotion.image && (
              <div className="h-48 bg-gray-200 dark:bg-gray-700 relative">
                <img
                  src={promotion.image}
                  alt={promotion.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{promotion.title}</h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      promotion.type === 'banner' 
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                        : promotion.type === 'popup'
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                        : promotion.type === 'flash_sale'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                        : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                    }`}>
                      {(promotion.type || 'promotion').replace('_', ' ').toUpperCase()}
                    </span>
                    {promotion.isArchived && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                        <Archive size={10} />
                        ARCHIVED
                      </span>
                    )}
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  promotion.status === 'active'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                }`}>
                  {promotion.status}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                {promotion.description}
              </p>

              <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mb-4">
                <div className="flex items-center gap-1">
                  <Eye size={14} />
                  {promotion.viewCount || 0}
                </div>
                <div className="flex items-center gap-1">
                  <MousePointerClick size={14} />
                  {promotion.clickCount || 0}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={14} />
                  {new Date(promotion.endDate).toLocaleDateString()}
                </div>
              </div>

              {promotion.discountCode && (
                <div className="mb-4 p-2 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Discount Code</div>
                  <div className="font-mono font-semibold text-primary-600 dark:text-primary-400">
                    {promotion.discountCode}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingPromotion(promotion)
                    setShowForm(true)
                  }}
                  disabled={promotion.isArchived}
                  className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                    promotion.isArchived
                      ? 'bg-gray-200 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                  title={promotion.isArchived ? 'Cannot edit archived promotion. Unarchive it first.' : 'Edit promotion'}
                >
                  <Edit size={16} />
                  Edit
                </button>
                <button
                  onClick={() => handleArchive(promotion._id, promotion.isArchived)}
                  disabled={actionLoading === promotion._id}
                  className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed ${
                    promotion.isArchived
                      ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white'
                      : 'bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white'
                  }`}
                >
                  {promotion.isArchived ? (
                    <>
                      <RotateCcw size={16} />
                      Unarchive
                    </>
                  ) : (
                    <>
                      <Archive size={16} />
                      Archive
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {promotions.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
          <Megaphone className="text-gray-400 mx-auto mb-3" size={48} />
          <p className="text-gray-500 dark:text-gray-400 font-medium">No promotions found</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Create your first promotion</p>
        </div>
      )}
    </div>
  )
}

function PromotionForm({ promotion, onClose, onSuccess }: any) {
  // Prevent editing if promotion is archived
  const isArchived = promotion?.isArchived === true
  // Helper function to format date for input field (handles timezone correctly)
  const formatDateForInput = (date: string | Date | undefined) => {
    if (!date) return ''
    const d = new Date(date)
    // Get local date components to avoid timezone issues
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  // Normalize displayOn to always be an array
  const normalizeDisplayOn = (displayOn: string | string[] | undefined): string[] => {
    if (!displayOn) return ['all']
    if (Array.isArray(displayOn)) return displayOn.length > 0 ? displayOn : ['all']
    return [displayOn]
  }

  const [formData, setFormData] = useState({
    title: promotion?.title || '',
    description: promotion?.description || '',
    type: promotion?.type || 'banner',
    image: promotion?.image || '',
    link: promotion?.link || '',
    discountCode: promotion?.discountCode || '',
    discountType: promotion?.discountType || 'percentage',
    discountValue: promotion?.discountValue || '',
    minPurchase: promotion?.minPurchase || '',
    maxDiscount: promotion?.maxDiscount || '',
    usageLimit: promotion?.usageLimit || '',
    startDate: formatDateForInput(promotion?.startDate),
    endDate: formatDateForInput(promotion?.endDate),
    status: promotion?.status || 'active',
    priority: promotion?.priority || 1,
    displayOn: normalizeDisplayOn(promotion?.displayOn),
    // Popup settings
    popupTriggerType: promotion?.popupSettings?.triggerType || 'exit_intent',
    popupDelay: promotion?.popupSettings?.delay || 2000,
    popupScrollPercentage: promotion?.popupSettings?.scrollPercentage || 50,
    popupFrequencyDays: promotion?.popupSettings?.frequencyDays || 7,
    popupMaxViewsPerUser: promotion?.popupSettings?.maxViewsPerUser || 3,
    popupAutoCloseDelay: promotion?.popupSettings?.autoCloseDelay || 0,
    popupDeviceType: promotion?.popupSettings?.deviceType || 'all',
    popupPages: promotion?.popupSettings?.pages || ['all'],
  })
  const [isLoading, setIsLoading] = useState(false)

  // Update form data when promotion prop changes (e.g., when editing a different promotion)
  useEffect(() => {
    if (promotion) {
      setFormData({
        title: promotion.title || '',
        description: promotion.description || '',
        type: promotion.type || 'banner',
        image: promotion.image || '',
        link: promotion.link || '',
        discountCode: promotion.discountCode || '',
        discountType: promotion.discountType || 'percentage',
        discountValue: promotion.discountValue || '',
        minPurchase: promotion.minPurchase || '',
        maxDiscount: promotion.maxDiscount || '',
        usageLimit: promotion.usageLimit || '',
        startDate: formatDateForInput(promotion.startDate),
        endDate: formatDateForInput(promotion.endDate),
        status: promotion.status || 'active',
        priority: promotion.priority || 1,
        displayOn: normalizeDisplayOn(promotion.displayOn),
        // Popup settings
        popupTriggerType: promotion.popupSettings?.triggerType || 'exit_intent',
        popupDelay: promotion.popupSettings?.delay || 2000,
        popupScrollPercentage: promotion.popupSettings?.scrollPercentage || 50,
        popupFrequencyDays: promotion.popupSettings?.frequencyDays || 7,
        popupMaxViewsPerUser: promotion.popupSettings?.maxViewsPerUser || 3,
        popupAutoCloseDelay: promotion.popupSettings?.autoCloseDelay || 0,
        popupDeviceType: promotion.popupSettings?.deviceType || 'all',
        popupPages: promotion.popupSettings?.pages || ['all'],
      })
    } else {
      // Reset form for new promotion
      setFormData({
        title: '',
        description: '',
        type: 'banner',
        image: '',
        link: '',
        discountCode: '',
        discountType: 'percentage',
        discountValue: '',
        minPurchase: '',
        maxDiscount: '',
        usageLimit: '',
        startDate: '',
        endDate: '',
        status: 'active',
        priority: 1,
        displayOn: ['all'],
        // Popup settings defaults
        popupTriggerType: 'exit_intent',
        popupDelay: 2000,
        popupScrollPercentage: 50,
        popupFrequencyDays: 7,
        popupMaxViewsPerUser: 3,
        popupAutoCloseDelay: 0,
        popupDeviceType: 'all',
        popupPages: ['all'],
      })
    }
  }, [promotion])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Prevent submission if archived
    if (isArchived) {
      toast.error('Cannot update archived promotion. Please unarchive it first.')
      return
    }
    
    setIsLoading(true)

    try {
      // For banner type, discount code and value are required
      if (formData.type === 'banner') {
        if (!formData.discountCode || !formData.discountCode.trim()) {
          toast.error('Discount code is required for banner promotions')
          setIsLoading(false)
          return
        }
        if (!formData.discountValue || parseFloat(formData.discountValue) <= 0) {
          toast.error('Discount value is required for banner promotions')
          setIsLoading(false)
          return
        }
        // Validate percentage range
        if (formData.discountType === 'percentage' && parseFloat(formData.discountValue) > 100) {
          toast.error('Discount percentage cannot exceed 100%')
          setIsLoading(false)
          return
        }
      } else {
        // For other types, validate discount fields if discountCode is provided
        if (formData.discountCode && formData.discountCode.trim()) {
          if (!formData.discountValue || parseFloat(formData.discountValue) <= 0) {
            toast.error('Please enter a valid discount value')
            setIsLoading(false)
            return
          }
          
          // Validate percentage range
          if (formData.discountType === 'percentage' && parseFloat(formData.discountValue) > 100) {
            toast.error('Discount percentage cannot exceed 100%')
            setIsLoading(false)
            return
          }
        }
      }

      // Convert date strings to Date objects, setting time to start of day in local timezone
      // This ensures dates are saved correctly without timezone conversion issues
      const startDate = formData.startDate ? new Date(formData.startDate + 'T00:00:00') : new Date()
      const endDate = formData.endDate ? new Date(formData.endDate + 'T23:59:59') : new Date()
      
      // Handle displayOn - for popup type, use popupPages instead
      let displayOnArray: string[] = ['all']
      if (formData.type === 'popup') {
        // For popup type, use popupPages from popup settings
        displayOnArray = Array.isArray(formData.popupPages) && formData.popupPages.length > 0
          ? formData.popupPages
          : ['all']
      } else {
        // For other types, use the general displayOn field
        displayOnArray = Array.isArray(formData.displayOn) 
          ? [...formData.displayOn] 
          : (formData.displayOn ? [formData.displayOn] : [])
        
        // Remove 'all' if other options exist
        if (displayOnArray.includes('all') && displayOnArray.length > 1) {
          displayOnArray = displayOnArray.filter((d) => d !== 'all')
        }
        
        // If nothing is selected, default to 'all'
        if (displayOnArray.length === 0) {
          displayOnArray = ['all']
        }
        
        // Remove any duplicates
        displayOnArray = Array.from(new Set(displayOnArray)) as string[]
      }

      // Prepare discount fields - only include if discountCode is provided
      const discountFields = formData.discountCode && formData.discountCode.trim() ? {
        discountType: formData.discountType,
        discountValue: parseFloat(formData.discountValue),
        minPurchase: formData.minPurchase ? parseFloat(formData.minPurchase) : 0,
        maxDiscount: formData.maxDiscount ? parseFloat(formData.maxDiscount) : null,
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
      } : {}

      // Prepare popup settings - only include if type is 'popup'
      const popupSettings = formData.type === 'popup' ? {
        popupSettings: {
          triggerType: formData.popupTriggerType,
          delay: parseInt(formData.popupDelay) || 2000,
          scrollPercentage: parseInt(formData.popupScrollPercentage) || 50,
          frequencyDays: parseInt(formData.popupFrequencyDays) || 7,
          maxViewsPerUser: parseInt(formData.popupMaxViewsPerUser) || 3,
          autoCloseDelay: parseInt(formData.popupAutoCloseDelay) || 0,
          deviceType: formData.popupDeviceType,
          pages: formData.popupPages || ['all'],
          daysSinceLastVisit: null,
        }
      } : {}

      // For banner type, auto-generate title and description (not shown in form but required by backend)
      let finalTitle = formData.title
      let finalDescription = formData.description
      
      if (formData.type === 'banner') {
        // Generate discount text for title/description
        const discountText = formData.discountValue 
          ? (formData.discountType === 'percentage' 
              ? `${formData.discountValue}%`
              : formData.discountType === 'fixed'
              ? `Rs. ${formData.discountValue}`
              : formData.discountType === 'free_shipping'
              ? 'Free Shipping'
              : 'discount')
          : 'discount'
        finalTitle = `Banner: ${discountText} Discount`
        finalDescription = `To get ${discountText} discount, click this link`
      }

      const data = {
        ...formData,
        title: finalTitle,
        description: finalDescription,
        ...discountFields,
        ...popupSettings,
        startDate: startDate,
        endDate: endDate,
        priority: parseInt(formData.priority),
        displayOn: displayOnArray, // For popup, this will use popupPages, for others it uses displayOn
      }
      
      // Remove popup form fields from data (they're now in popupSettings)
      if (formData.type === 'popup') {
        delete data.popupTriggerType
        delete data.popupDelay
        delete data.popupScrollPercentage
        delete data.popupFrequencyDays
        delete data.popupMaxViewsPerUser
        delete data.popupAutoCloseDelay
        delete data.popupDeviceType
        delete data.popupPages
        // For popup type, displayOn is already set from popupPages above
      }
      
      console.log('Submitting promotion with discount:', discountFields)

      if (promotion?._id) {
        await api.put(`/promotions/${promotion._id}`, data)
        toast.success('Promotion updated')
      } else {
        await api.post('/promotions', data)
        toast.success('Promotion created')
      }
      onSuccess()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save promotion')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700 my-8"
      >
        <div className="p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                <Megaphone className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {promotion ? 'Edit Promotion' : 'Create New Promotion'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {isArchived && (
            <div className="mb-6 p-4 bg-orange-50 dark:bg-orange-900/20 border-2 border-orange-200 dark:border-orange-800 rounded-xl">
              <div className="flex items-start gap-3">
                <Archive className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-orange-900 dark:text-orange-300 mb-1">Archived Promotion</p>
                  <p className="text-sm text-orange-700 dark:text-orange-400">
                    This promotion is archived and cannot be edited. Please unarchive it first to make changes.
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              {/* Title field - hide for banner type */}
              {formData.type !== 'banner' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                    placeholder="Summer Sale"
                  />
                </div>
              )}
              <div className={formData.type === 'banner' ? 'col-span-2' : ''}>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Type *
                </label>
                <select
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all cursor-pointer"
                >
                  <option value="banner">Banner</option>
                  <option value="popup">Popup</option>
                  <option value="badge">Badge</option>
                  <option value="flash_sale">Flash Sale</option>
                </select>
              </div>
            </div>

            {/* Description field - hide for banner type */}
            {formData.type !== 'banner' && (
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Description *
                </label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all resize-none"
                  rows={3}
                  placeholder="Promotion description"
                />
              </div>
            )}
            
            {/* Info message for banner type */}
            {formData.type === 'banner' && (
              <div className="border-2 border-blue-200 dark:border-blue-800 rounded-xl p-4 bg-blue-50 dark:bg-blue-900/20">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-xs font-bold">ℹ️</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-1">
                      Banner Message Format
                    </p>
                    <p className="text-sm text-blue-700 dark:text-blue-400">
                      The banner will automatically display: <strong>&quot;To get [X]% discount, click this link&quot;</strong> where [X] is the discount percentage you configure below. Title and Description are not needed for banners.
                    </p>
                  </div>
                </div>
              </div>
            )}


            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Link URL
                </label>
                <input
                  type="text"
                  value={formData.link}
                  onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                  placeholder="/products?category=summer"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Discount Code {formData.type === 'banner' && '(Required for banner)'}
                </label>
                <input
                  type="text"
                  value={formData.discountCode}
                  onChange={(e) => setFormData({ ...formData, discountCode: e.target.value.toUpperCase() })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all font-mono"
                  placeholder="SUMMER50"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {formData.type === 'banner' 
                    ? 'Discount code is required for banner. The banner will show "To get [X]% discount, click this link"'
                    : 'If provided, a discount will be created/updated automatically'}
                </p>
              </div>
            </div>

            {/* Discount Configuration Section */}
            {formData.discountCode && (
              <div className="border-2 border-primary-200 dark:border-primary-800 rounded-xl p-6 bg-primary-50 dark:bg-primary-900/20">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold">
                    %
                  </div>
                  Discount Configuration
                </h3>
                
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Discount Type *
                    </label>
                    <select
                      value={formData.discountType}
                      onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all cursor-pointer"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount</option>
                      <option value="free_shipping">Free Shipping</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Discount Value *
                      {formData.discountType === 'percentage' && ' (%)'}
                      {formData.discountType === 'fixed' && ' (Rs.)'}
                    </label>
                    <input
                      type="number"
                      required={!!formData.discountCode}
                      min="0"
                      max={formData.discountType === 'percentage' ? '100' : undefined}
                      step={formData.discountType === 'percentage' ? '1' : '1'}
                      value={formData.discountValue}
                      onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      placeholder={formData.discountType === 'percentage' ? '50' : '100'}
                    />
                    {!formData.discountValue && formData.discountCode && (
                      <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                        Discount value is required when discount code is provided
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Min Purchase (Rs.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.minPurchase}
                      onChange={(e) => setFormData({ ...formData, minPurchase: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Max Discount (Rs.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.maxDiscount}
                      onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      placeholder="Unlimited"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Usage Limit
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.usageLimit}
                      onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      placeholder="Unlimited"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Start Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  End Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                />
              </div>
            </div>

            <div className={`grid gap-6 ${formData.type === 'popup' ? 'grid-cols-2' : 'grid-cols-3'}`}>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Priority
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 1 })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Higher = shown first</p>
              </div>
              
              {/* Display On - Hide for popup type since popup has its own pages field */}
              {formData.type !== 'popup' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Display On *
                  </label>
                  <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-white dark:bg-gray-900">
                    <div className="space-y-3">
                      {[
                        { value: 'all', label: 'All Pages' },
                        { value: 'homepage', label: 'Home Page' },
                        { value: 'products', label: 'Products Page' },
                        { value: 'cart', label: 'Cart Page' },
                        { value: 'checkout', label: 'Checkout Page' },
                      ].map((option) => {
                      // Ensure we're checking against an array
                      const displayOnArray = Array.isArray(formData.displayOn) 
                        ? formData.displayOn 
                        : (formData.displayOn ? [formData.displayOn] : ['all'])
                      
                      // Check if this option is selected
                      const isChecked = displayOnArray.includes(option.value)
                      
                      // Special handling: if 'all' is in array with other values, don't show 'all' as checked
                      const showAsChecked = option.value === 'all' 
                        ? (displayOnArray.length === 1 && displayOnArray[0] === 'all')
                        : isChecked && !displayOnArray.includes('all')
                      
                      return (
                        <label
                          key={option.value}
                          className="flex items-center gap-3 cursor-pointer group hover:bg-gray-50 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={showAsChecked}
                            onChange={(e) => {
                              // Get current state as a clean array
                              let currentArray = Array.isArray(formData.displayOn) 
                                ? [...formData.displayOn] 
                                : (formData.displayOn ? [formData.displayOn] : ['all'])
                              
                              // Remove 'all' if it exists (we'll handle it separately)
                              currentArray = currentArray.filter((d) => d !== 'all')
                              
                              if (option.value === 'all') {
                                // If "All Pages" is being checked, set only 'all'
                                if (e.target.checked) {
                                  setFormData({
                                    ...formData,
                                    displayOn: ['all'],
                                  })
                                } else {
                                  // If unchecking 'all', set to empty (will default in submit)
                                  setFormData({
                                    ...formData,
                                    displayOn: [],
                                  })
                                }
                              } else {
                                // For other options
                                if (e.target.checked) {
                                  // Add this option
                                  if (!currentArray.includes(option.value)) {
                                    currentArray.push(option.value)
                                  }
                                } else {
                                  // Remove this option
                                  currentArray = currentArray.filter((d) => d !== option.value)
                                }
                                
                                // Update state (empty array is fine, we'll handle default in submit)
                                setFormData({
                                  ...formData,
                                  displayOn: currentArray,
                                })
                              }
                            }}
                            className="w-5 h-5 rounded border-2 border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 cursor-pointer transition-all"
                          />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">
                            {option.label}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Select one or more pages where this promotion should be displayed. &quot;All Pages&quot; will override other selections.
                </p>
                {(() => {
                  const currentArray = Array.isArray(formData.displayOn) 
                    ? formData.displayOn 
                    : (formData.displayOn ? [formData.displayOn] : ['all'])
                  const selectedPages = currentArray.filter(d => d !== 'all')
                  return selectedPages.length > 0 || (currentArray.length === 1 && currentArray[0] === 'all') ? (
                    <div className="mt-2 p-2 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                      <p className="text-xs font-semibold text-primary-700 dark:text-primary-300">
                        Selected: {selectedPages.length > 0
                          ? selectedPages.map(d => d.charAt(0).toUpperCase() + d.slice(1).replace('_', ' ')).join(', ')
                          : 'All Pages'}
                      </p>
                    </div>
                  ) : null
                })()}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Status *
                </label>
                <select
                  required
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all cursor-pointer"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* Popup Settings - Only show when type is 'popup' */}
            {formData.type === 'popup' && (
              <div className="border-2 border-purple-200 dark:border-purple-800 rounded-xl p-6 bg-purple-50 dark:bg-purple-900/20">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                    ⚙️
                  </div>
                  Popup Settings
                </h3>

                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Trigger Type *
                    </label>
                    <select
                      value={formData.popupTriggerType}
                      onChange={(e) => setFormData({ ...formData, popupTriggerType: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all cursor-pointer"
                    >
                      <option value="exit_intent">Exit Intent (Mouse Leave)</option>
                      <option value="delayed">Delayed (After Time)</option>
                      <option value="scroll">On Scroll Percentage</option>
                      <option value="immediate">Immediate</option>
                      <option value="first_visit">First Visit Only</option>
                    </select>
                  </div>
                  
                  {formData.popupTriggerType === 'delayed' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                        Delay (milliseconds)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={formData.popupDelay}
                        onChange={(e) => setFormData({ ...formData, popupDelay: parseInt(e.target.value) || 2000 })}
                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                        placeholder="2000"
                      />
                    </div>
                  )}

                  {formData.popupTriggerType === 'scroll' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                        Scroll Percentage (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={formData.popupScrollPercentage}
                        onChange={(e) => setFormData({ ...formData, popupScrollPercentage: parseInt(e.target.value) || 50 })}
                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                        placeholder="50"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Frequency (Days)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.popupFrequencyDays}
                      onChange={(e) => setFormData({ ...formData, popupFrequencyDays: parseInt(e.target.value) || 7 })}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      placeholder="7"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Show once per X days</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Max Views Per User
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.popupMaxViewsPerUser}
                      onChange={(e) => setFormData({ ...formData, popupMaxViewsPerUser: parseInt(e.target.value) || 3 })}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      placeholder="3"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Auto-Close Delay (ms)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1000"
                      value={formData.popupAutoCloseDelay}
                      onChange={(e) => setFormData({ ...formData, popupAutoCloseDelay: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      placeholder="0"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">0 = no auto-close</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Device Type
                    </label>
                    <select
                      value={formData.popupDeviceType}
                      onChange={(e) => setFormData({ ...formData, popupDeviceType: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all cursor-pointer"
                    >
                      <option value="all">All Devices</option>
                      <option value="mobile">Mobile Only</option>
                      <option value="desktop">Desktop Only</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Popup Pages
                    </label>
                    <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-white dark:bg-gray-900 max-h-32 overflow-y-auto">
                      <div className="space-y-2">
                        {[
                          { value: 'all', label: 'All Pages' },
                          { value: 'homepage', label: 'Homepage' },
                          { value: 'products', label: 'Products' },
                          { value: 'product_detail', label: 'Product Detail' },
                          { value: 'cart', label: 'Cart' },
                          { value: 'checkout', label: 'Checkout' },
                        ].map((option) => {
                          const popupPagesArray = Array.isArray(formData.popupPages) ? formData.popupPages : ['all']
                          const isChecked = popupPagesArray.includes(option.value)
                          
                          return (
                            <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  let newPages = [...popupPagesArray]
                                  if (e.target.checked) {
                                    if (option.value === 'all') {
                                      newPages = ['all']
                                    } else {
                                      newPages = newPages.filter(p => p !== 'all')
                                      if (!newPages.includes(option.value)) {
                                        newPages.push(option.value)
                                      }
                                    }
                                  } else {
                                    newPages = newPages.filter(p => p !== option.value)
                                    if (newPages.length === 0) {
                                      newPages = ['all']
                                    }
                                  }
                                  setFormData({ ...formData, popupPages: newPages })
                                }}
                                className="w-4 h-4 rounded border-2 border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-2 focus:ring-primary-500"
                              />
                              <span className="text-sm text-gray-700 dark:text-gray-300">{option.label}</span>
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4 justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all shadow-md hover:shadow-lg"
              >
                Cancel
              </button>
              <LoadingButton
                type="submit"
                isLoading={isLoading}
                disabled={isArchived}
                className={`px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 ${
                  isArchived ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {promotion ? 'Update Promotion' : 'Create Promotion'}
              </LoadingButton>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  )
}

