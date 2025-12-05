'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore, useAuthStore } from '@clothing-shop/utils'
import { CreditCard, Zap, Lock } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

interface QuickCheckoutProps {
  product: any
  quantity?: number
  size?: string
  color?: string
}

export default function QuickCheckout({ product, quantity = 1, size, color }: QuickCheckoutProps) {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const addItem = useCartStore((state) => state.addItem)
  const [isProcessing, setIsProcessing] = useState(false)

  const handleQuickCheckout = async () => {
    if (!isAuthenticated()) {
      toast.error('Please login to checkout')
      router.push('/login?redirect=/checkout')
      return
    }

    setIsProcessing(true)
    
    // Add to cart
    addItem({ product, quantity, size, color })
    
    // Small delay for UX
    setTimeout(() => {
      router.push('/checkout')
      setIsProcessing(false)
    }, 300)
  }

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleQuickCheckout}
      disabled={isProcessing}
      className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
    >
      {isProcessing ? (
        <>
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          Processing...
        </>
      ) : (
        <>
          <Zap className="w-4 h-4" />
          Buy Now
          <Lock className="w-3.5 h-3.5 opacity-75" />
        </>
      )}
    </motion.button>
  )
}

