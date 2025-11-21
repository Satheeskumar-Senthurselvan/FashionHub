'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore, useAuthStore, formatCurrency } from '@clothing-shop/utils'
import { motion } from 'framer-motion'
import { api } from '@clothing-shop/utils'
import toast from 'react-hot-toast'
import { LoadingButton } from '@clothing-shop/ui'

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
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Your cart is empty</h1>
        <a href="/products" className="btn-primary inline-block">
          Continue Shopping
        </a>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-8">
        {/* Shipping Address */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Shipping Address</h2>
          <div className="space-y-4">
            <input
              type="text"
              name="shippingName"
              placeholder="Full Name"
              required
              value={formData.shippingName}
              onChange={handleChange}
              className="input"
            />
            <input
              type="text"
              name="shippingStreet"
              placeholder="Street Address"
              required
              value={formData.shippingStreet}
              onChange={handleChange}
              className="input"
            />
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                name="shippingCity"
                placeholder="City"
                required
                value={formData.shippingCity}
                onChange={handleChange}
                className="input"
              />
              <input
                type="text"
                name="shippingState"
                placeholder="State"
                required
                value={formData.shippingState}
                onChange={handleChange}
                className="input"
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
                className="input"
              />
              <input
                type="text"
                name="shippingCountry"
                placeholder="Country"
                required
                value={formData.shippingCountry}
                onChange={handleChange}
                className="input"
              />
            </div>
            <input
              type="tel"
              name="shippingPhone"
              placeholder="Phone Number"
              required
              value={formData.shippingPhone}
              onChange={handleChange}
              className="input"
            />
          </div>

          {/* Billing Address */}
          <div className="mt-8">
            <label className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                name="billingSame"
                checked={formData.billingSame}
                onChange={handleChange}
                className="w-4 h-4"
              />
              <span>Billing address same as shipping</span>
            </label>

            {!formData.billingSame && (
              <div className="space-y-4">
                <input
                  type="text"
                  name="billingName"
                  placeholder="Full Name"
                  value={formData.billingName}
                  onChange={handleChange}
                  className="input"
                />
                <input
                  type="text"
                  name="billingStreet"
                  placeholder="Street Address"
                  value={formData.billingStreet}
                  onChange={handleChange}
                  className="input"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="billingCity"
                    placeholder="City"
                    value={formData.billingCity}
                    onChange={handleChange}
                    className="input"
                  />
                  <input
                    type="text"
                    name="billingState"
                    placeholder="State"
                    value={formData.billingState}
                    onChange={handleChange}
                    className="input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="billingZip"
                    placeholder="ZIP Code"
                    value={formData.billingZip}
                    onChange={handleChange}
                    className="input"
                  />
                  <input
                    type="text"
                    name="billingCountry"
                    placeholder="Country"
                    value={formData.billingCountry}
                    onChange={handleChange}
                    className="input"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="mt-8">
            <h2 className="text-2xl font-semibold mb-4">Payment Method</h2>
            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              className="input"
            >
              <option value="stripe">Credit Card (Stripe)</option>
              <option value="paypal">PayPal</option>
              <option value="cod">Cash on Delivery</option>
            </select>
          </div>
        </div>

        {/* Order Summary */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Order Summary</h2>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 space-y-4">
            {items.map((item) => (
              <div key={`${item.product._id}-${item.size}-${item.color}`} className="flex gap-4">
                <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded" />
                <div className="flex-1">
                  <h3 className="font-semibold">{item.product.name}</h3>
                  {item.size && <p className="text-sm text-gray-500">Size: {item.size}</p>}
                  {item.color && <p className="text-sm text-gray-500">Color: {item.color}</p>}
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-semibold">{formatCurrency(item.product.price * item.quantity)}</p>
              </div>
            ))}
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{formatCurrency(shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
            <LoadingButton
              type="submit"
              isLoading={isProcessing}
              className="w-full btn-primary"
            >
              Place Order
            </LoadingButton>
          </div>
        </div>
      </form>
    </div>
  )
}

