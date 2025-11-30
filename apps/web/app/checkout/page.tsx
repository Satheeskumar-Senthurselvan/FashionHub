'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore, useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { motion } from 'framer-motion'
import { api } from '@clothing-shop/utils'
import toast from 'react-hot-toast'
import { LoadingButton } from '@clothing-shop/ui'
import { ShoppingBag, MapPin, CreditCard, Package, ArrowRight, Lock } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { analytics } from '@/lib/analytics'

export default function CheckoutPage() {
  const router = useRouter()
  const items = useCartStore((state) => state.items)
  const clearCart = useCartStore((state) => state.clearCart)
  const getTotalFn = useCartStore((state) => state.getTotal)
  const { isAuthenticated } = useAuthStore()

  const [formData, setFormData] = useState({
    shippingName: '',
    shippingStreet: '',
    shippingCity: '',
    shippingState: '',
    shippingZip: '',
    shippingCountry: '',
    shippingPhone: '',
    billingSame: true,
    billingName: '',
    billingStreet: '',
    billingCity: '',
    billingState: '',
    billingZip: '',
    billingCountry: '',
    paymentMethod: 'stripe',
  })

  const [isProcessing, setIsProcessing] = useState(false)
  const cartDiscountCode = useCartStore((state) => state.discountCode)
  const [discountCode, setDiscountCode] = useState('')
  const [discountApplied, setDiscountApplied] = useState(false)
  const [discountAmount, setDiscountAmount] = useState(0)
  const [discountError, setDiscountError] = useState('')
  const [appliedDiscount, setAppliedDiscount] = useState<any>(null)
  const [isValidatingDiscount, setIsValidatingDiscount] = useState(false)
  const validationInProgressRef = useRef(false)
  
  // Auto-apply discount code from cart store or sessionStorage
  useEffect(() => {
    // Only run if we have items in cart and haven't applied a discount yet
    if (items.length === 0 || discountApplied || isValidatingDiscount) return
    
    // Prevent duplicate calls using ref
    if (validationInProgressRef.current) {
      console.log('[Flash Sale] Validation already in progress, skipping...')
      return
    }
    
    // Check for discount codes from sessionStorage (set by popup/flash sales) or cart store
    const storedDiscount = sessionStorage.getItem('flash_sale_discount')
    const codeToApply = cartDiscountCode || storedDiscount
    
    // Auto-apply discount code if available and not already applied
    if (codeToApply && !discountCode) {
      // Mark as in progress immediately
      validationInProgressRef.current = true
      
      console.log('[Flash Sale] Auto-applying discount code:', codeToApply)
      console.log('[Flash Sale] Cart items:', items.length)
      console.log('[Flash Sale] Current discount applied:', discountApplied)
      
      setDiscountCode(codeToApply)
      setIsValidatingDiscount(true)
      
      // Auto-apply the discount immediately (no delay needed)
      const validateDiscount = async () => {
        const abortController = new AbortController()
        const timeoutId = setTimeout(() => {
          console.log('[Flash Sale] Validation timeout - aborting request')
          abortController.abort()
        }, 5000) // 5 second timeout
        
        try {
          console.log('[Flash Sale] Starting validation API call...')
          const { user } = useAuthStore.getState()
          const productIds = items.map(item => item.product._id)
          const currentSubtotal = getTotalFn()
          
          console.log('[Flash Sale] Validation params:', {
            code: codeToApply.toUpperCase().trim(),
            userId: user?.id || null,
            cartTotal: currentSubtotal,
            productCount: productIds.length,
          })
          
          const startTime = Date.now()
          const response = await api.post('/discounts/validate', {
            code: codeToApply.toUpperCase().trim(),
            userId: user?.id || null,
            cartTotal: currentSubtotal,
            productIds,
          }, {
            signal: abortController.signal,
            timeout: 5000, // 5 second timeout
          })
          
          const duration = Date.now() - startTime
          console.log('[Flash Sale] Validation completed in', duration, 'ms')
          console.log('[Flash Sale] Response data:', response.data)
          clearTimeout(timeoutId)

          // Check if validation was successful
          if (response.data && response.data.valid === true) {
            const discount = response.data.discount
            const amount = discount.amount || 0
            
            setDiscountAmount(amount)
            setDiscountApplied(true)
            setAppliedDiscount(discount)
            setDiscountError('')
            
            // Track discount code applied
            analytics.discountCodeApplied(discount.code, amount)
            
            // Clear stored flash sale discount after successful application
            sessionStorage.removeItem('flash_sale_discount')
            sessionStorage.removeItem('flash_sale_id')
            
            console.log('[Flash Sale] Discount applied successfully:', discount.code, 'Amount:', amount)
            toast.success(
              `Discount code "${discount.code}" automatically applied! You saved ${formatCurrency(amount)}`,
              {
                duration: 4000,
                icon: '🎉',
              }
            )
          } else {
            // Validation failed - show error message
            const errorMessage = response.data?.message || 'Invalid discount code'
            console.log('[Flash Sale] Validation failed:', errorMessage)
            setDiscountError(errorMessage)
            setDiscountAmount(0)
            setDiscountApplied(false)
            toast.error(errorMessage, {
              duration: 4000,
            })
          }
        } catch (error: any) {
          clearTimeout(timeoutId)
          console.error('[Flash Sale] Error applying discount:', error)
          console.error('[Flash Sale] Error details:', {
            name: error.name,
            code: error.code,
            message: error.message,
            response: error.response?.data,
            status: error.response?.status,
          })
          
          if (error.name === 'AbortError' || error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
            setDiscountError('Validation timeout. Please try again.')
            toast.error('Validation took too long. Please try again.', {
              duration: 3000,
            })
          } else if (error.response?.status === 404) {
            // Check if it's a route 404 or discount not found
            if (error.config?.url?.includes('/discounts/validate')) {
              setDiscountError('Discount validation service unavailable. Please try again later.')
              toast.error('Discount validation service unavailable. Please try again later.', {
                duration: 4000,
              })
              console.error('[Flash Sale] Route not found - server may need restart')
            } else {
              setDiscountError('Discount code not found')
              toast.error('Discount code not found', {
                duration: 3000,
              })
            }
          } else if (error.response?.status === 400) {
            const errorMsg = error.response?.data?.message || 'Invalid discount code'
            setDiscountError(errorMsg)
            toast.error(errorMsg, {
              duration: 3000,
            })
          } else {
            setDiscountError(error.response?.data?.message || 'Failed to apply discount code')
            toast.error(error.response?.data?.message || 'Failed to apply discount code', {
              duration: 3000,
            })
          }
          
          setDiscountAmount(0)
          setDiscountApplied(false)
        } finally {
          setIsValidatingDiscount(false)
          validationInProgressRef.current = false
          console.log('[Flash Sale] Validation process completed')
        }
      }
      
      // Execute immediately (no delay)
      validateDiscount()
      
      // Cleanup function
      return () => {
        validationInProgressRef.current = false
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartDiscountCode, items.length, discountApplied])

  // Calculate totals after state is defined
  const subtotal = getTotalFn()
  const shipping = subtotal >= 5000 ? 0 : 500 // Free shipping over Rs. 5,000
  const tax = subtotal * 0.1 // 10% tax
  const total = subtotal + shipping + tax - discountAmount

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === 'checkbox') {
      setFormData({ ...formData, [name]: (e.target as HTMLInputElement).checked })
    } else {
      setFormData({ ...formData, [name]: value })
    }
  }

  useEffect(() => {
    if (items.length > 0) {
      // Track begin checkout
      analytics.beginCheckout(total, items.length)
    }
  }, [items, total])

  const handleApplyDiscount = async (code?: string) => {
    const codeToValidate = code || discountCode.trim()
    
    if (!codeToValidate) {
      setDiscountError('Please enter a discount code')
      return
    }

    setIsValidatingDiscount(true)
    setDiscountError('')

    const abortController = new AbortController()
    const timeoutId = setTimeout(() => abortController.abort(), 5000) // 5 second timeout

    try {
      const { user } = useAuthStore.getState()
      const productIds = items.map(item => item.product._id)
      
      const response = await api.post('/discounts/validate', {
        code: codeToValidate.toUpperCase().trim(),
        userId: user?.id || null,
        cartTotal: subtotal,
        productIds,
      }, {
        signal: abortController.signal,
        timeout: 5000, // 5 second timeout
      })
      
      clearTimeout(timeoutId)

      // Check if validation was successful
      if (response.data && response.data.valid === true) {
        const discount = response.data.discount
        const amount = discount.amount || 0
        
        setDiscountAmount(amount)
        setDiscountApplied(true)
        setAppliedDiscount(discount)
        setDiscountError('')
        setDiscountCode(codeToValidate.toUpperCase().trim())
        
        // Track discount code applied
        analytics.discountCodeApplied(discount.code, amount)
        
        // Clear stored flash sale discount after successful application
        sessionStorage.removeItem('flash_sale_discount')
        sessionStorage.removeItem('flash_sale_id')
        toast.success(`Discount code "${discount.code}" applied! You saved ${formatCurrency(amount)}`)
      } else {
        // Validation failed
        const errorMessage = response.data?.message || 'Invalid discount code'
        setDiscountError(errorMessage)
        setDiscountAmount(0)
        setDiscountApplied(false)
        setAppliedDiscount(null)
        toast.error(errorMessage, {
          duration: 4000,
        })
      }
    } catch (error: any) {
      clearTimeout(timeoutId)
      
      if (error.name === 'AbortError' || error.code === 'ECONNABORTED') {
        setDiscountError('Validation timeout. Please try again.')
        toast.error('Validation took too long. Please try again.', {
          duration: 3000,
        })
      } else {
        setDiscountError(error.response?.data?.message || 'Failed to validate discount code')
        if (error.response?.data?.message) {
          toast.error(error.response.data.message, {
            duration: 3000,
          })
        }
      }
      
      setDiscountAmount(0)
      setDiscountApplied(false)
      setAppliedDiscount(null)
    } finally {
      setIsValidatingDiscount(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!isAuthenticated()) {
      toast.error('Please login to checkout')
      router.push('/login?redirect=/checkout')
      return
    }

    setIsProcessing(true)
    
    // Track payment info added
    analytics.addPaymentInfo(total)

    try {
      const orderData = {
        items: items.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
          price: item.product.price,
        })),
        shippingAddress: {
          name: formData.shippingName,
          street: formData.shippingStreet,
          city: formData.shippingCity,
          state: formData.shippingState,
          zipCode: formData.shippingZip,
          country: formData.shippingCountry,
          phone: formData.shippingPhone,
        },
        billingAddress: formData.billingSame
          ? {
              name: formData.shippingName,
              street: formData.shippingStreet,
              city: formData.shippingCity,
              state: formData.shippingState,
              zipCode: formData.shippingZip,
              country: formData.shippingCountry,
            }
          : {
              name: formData.billingName,
              street: formData.billingStreet,
              city: formData.billingCity,
              state: formData.billingState,
              zipCode: formData.billingZip,
              country: formData.billingCountry,
            },
        paymentMethod: formData.paymentMethod,
        subtotal: subtotal,
        shipping: 10,
        tax: tax,
        total: total,
      }

      const response = await api.post('/orders', orderData)
      const orderId = response.data._id
      
      // Track purchase conversion
      analytics.purchase(orderId, total, items.length, discountAmount)
      
      clearCart()
      toast.success('Order placed successfully!')
      router.push(`/orders/${orderId}`)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to place order')
    } finally {
      setIsProcessing(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-purple-600 text-white">
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute inset-0">
            <div className="absolute top-20 left-10 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob" />
            <div className="absolute top-40 right-10 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000" />
          </div>
          <div className="relative container mx-auto px-4 py-20 md:py-24">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center max-w-2xl mx-auto"
            >
              <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-6">
                <ShoppingBag className="w-12 h-12" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">Your Cart is Empty</h1>
              <p className="text-xl text-white/90 mb-8">Add some items to your cart to continue</p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-lg font-semibold hover:bg-white/30 transition-all shadow-lg"
              >
                Continue Shopping
                <ArrowRight className="w-5 h-5" />
              </Link>
            </motion.div>
          </div>
        </section>
      </div>
    )
  }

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
            className="text-center max-w-2xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-block mb-6"
            >
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto">
                <ShoppingBag className="w-10 h-10" />
              </div>
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Checkout</h1>
            <p className="text-xl text-white/90">Complete your order details</p>
          </motion.div>
        </div>
      </section>

      {/* Checkout Form */}
      <section className="py-12 bg-gray-50 dark:bg-gray-800 -mt-8">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <form onSubmit={handleSubmit} className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-8">
              {/* Shipping & Billing Address */}
              <div className="lg:col-span-2 space-y-6">
                {/* Shipping Address */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 lg:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Shipping Address</h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Where should we deliver your order?</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <input
                      type="text"
                      name="shippingName"
                      placeholder="Full Name"
                      required
                      value={formData.shippingName}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                    />
                    <input
                      type="text"
                      name="shippingStreet"
                      placeholder="Street Address"
                      required
                      value={formData.shippingStreet}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        name="shippingCity"
                        placeholder="City"
                        required
                        value={formData.shippingCity}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      />
                      <input
                        type="text"
                        name="shippingState"
                        placeholder="State"
                        required
                        value={formData.shippingState}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        name="shippingZip"
                        placeholder="ZIP Code"
                        required
                        value={formData.shippingZip}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      />
                      <input
                        type="text"
                        name="shippingCountry"
                        placeholder="Country"
                        required
                        value={formData.shippingCountry}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      />
                    </div>
                    <input
                      type="tel"
                      name="shippingPhone"
                      placeholder="Phone Number"
                      required
                      value={formData.shippingPhone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                    />
                  </div>
                </div>

                {/* Billing Address */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 lg:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Billing Address</h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Billing information</p>
                    </div>
                  </div>
                  <label className="flex items-center gap-3 mb-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <input
                      type="checkbox"
                      name="billingSame"
                      checked={formData.billingSame}
                      onChange={handleChange}
                      className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <span className="text-gray-700 dark:text-gray-300 font-medium">Billing address same as shipping</span>
                  </label>

                  {!formData.billingSame && (
                    <div className="space-y-4">
                      <input
                        type="text"
                        name="billingName"
                        placeholder="Full Name"
                        value={formData.billingName}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      />
                      <input
                        type="text"
                        name="billingStreet"
                        placeholder="Street Address"
                        value={formData.billingStreet}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          type="text"
                          name="billingCity"
                          placeholder="City"
                          value={formData.billingCity}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                        />
                        <input
                          type="text"
                          name="billingState"
                          placeholder="State"
                          value={formData.billingState}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          type="text"
                          name="billingZip"
                          placeholder="ZIP Code"
                          value={formData.billingZip}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                        />
                        <input
                          type="text"
                          name="billingCountry"
                          placeholder="Country"
                          value={formData.billingCountry}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                        />
                      </div>
                    </div>
                  )}

                  {/* Payment Method */}
                  <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                      Payment Method
                    </label>
                    <select
                      name="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                    >
                      <option value="stripe">Credit Card (Stripe)</option>
                      <option value="paypal">PayPal</option>
                      <option value="cod">Cash on Delivery</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 lg:p-8 sticky top-24">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                      <Package className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Order Summary</h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{items.length} {items.length === 1 ? 'item' : 'items'}</p>
                    </div>
                  </div>

                  <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                    {items.map((item) => (
                      <div key={`${item.product._id}-${item.size}-${item.color}`} className="flex gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                        <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700">
                          {item.product.images?.[0]?.url && (
                            <Image
                              src={item.product.images[0].url}
                              alt={item.product.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2">{item.product.name}</h3>
                          {item.size && <p className="text-xs text-gray-500 dark:text-gray-400">Size: {item.size}</p>}
                          {item.color && <p className="text-xs text-gray-500 dark:text-gray-400">Color: {item.color}</p>}
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-bold text-primary-600 dark:text-primary-400">{formatCurrency(item.product.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>

                  {/* Discount Code */}
                  <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                    {!discountApplied ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Discount Code"
                          value={discountCode}
                          onChange={(e) => setDiscountCode(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleApplyDiscount()}
                          className="flex-1 px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => handleApplyDiscount()}
                          disabled={isValidatingDiscount}
                          className="px-4 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-lg font-semibold hover:from-primary-700 hover:to-purple-700 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          {isValidatingDiscount ? (
                            <>
                              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              Validating...
                            </>
                          ) : 'Apply'}
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <div>
                          <p className="text-sm font-semibold text-green-700 dark:text-green-400">Discount Applied</p>
                          <p className="text-xs text-green-600 dark:text-green-500">{discountCode}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setDiscountApplied(false)
                            setDiscountAmount(0)
                            setDiscountCode('')
                            setAppliedDiscount(null)
                            setDiscountError('')
                          }}
                          className="text-xs text-green-600 dark:text-green-400 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                    {discountError && (
                      <p className="text-xs text-red-600 dark:text-red-400 mt-1">{discountError}</p>
                    )}
                  </div>

                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-3 mb-6">
                    <div className="flex justify-between text-gray-700 dark:text-gray-300">
                      <span>Subtotal</span>
                      <span className="font-semibold">{formatCurrency(subtotal)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-green-600 dark:text-green-400">
                        <span>Discount</span>
                        <span className="font-semibold">-{formatCurrency(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-gray-700 dark:text-gray-300">
                      <span>Shipping</span>
                      <span className="font-semibold">
                        {shipping === 0 ? (
                          <span className="text-green-600 dark:text-green-400">Free</span>
                        ) : (
                          formatCurrency(shipping)
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-700 dark:text-gray-300">
                      <span>Tax</span>
                      <span className="font-semibold">{formatCurrency(tax)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t border-gray-200 dark:border-gray-700 pt-3 text-gray-900 dark:text-white">
                      <span>Total</span>
                      <span className="text-primary-600 dark:text-primary-400">{formatCurrency(total)}</span>
                    </div>
                  </div>

                  <LoadingButton
                    type="submit"
                    isLoading={isProcessing}
                    className="w-full px-6 py-4 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {!isProcessing && <Lock className="w-5 h-5" />}
                    Place Order
                    {!isProcessing && <ArrowRight className="w-5 h-5" />}
                  </LoadingButton>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

