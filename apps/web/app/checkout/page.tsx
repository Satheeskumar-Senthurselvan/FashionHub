'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore, useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { motion } from 'framer-motion'
import { api } from '@clothing-shop/utils'
import toast from 'react-hot-toast'
import { LoadingButton } from '@clothing-shop/ui'
import { ShoppingBag, MapPin, CreditCard, Package, ArrowRight, Lock } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export default function CheckoutPage() {
  const router = useRouter()
  const items = useCartStore((state) => state.items)
  const clearCart = useCartStore((state) => state.clearCart)
  const getTotalFn = useCartStore((state) => state.getTotal)
  const { isAuthenticated } = useAuthStore()
  
  const subtotal = getTotalFn()
  const shipping = 500 // Rs. 500 shipping fee
  const tax = subtotal * 0.1 // 10% tax
  const total = subtotal + shipping + tax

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === 'checkbox') {
      setFormData({ ...formData, [name]: (e.target as HTMLInputElement).checked })
    } else {
      setFormData({ ...formData, [name]: value })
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
      clearCart()
      toast.success('Order placed successfully!')
      router.push(`/orders/${response.data._id}`)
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

                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-3 mb-6">
                    <div className="flex justify-between text-gray-700 dark:text-gray-300">
                      <span>Subtotal</span>
                      <span className="font-semibold">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-gray-700 dark:text-gray-300">
                      <span>Shipping</span>
                      <span className="font-semibold">{formatCurrency(shipping)}</span>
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

