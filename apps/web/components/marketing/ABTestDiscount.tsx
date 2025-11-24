'use client'

import { useState, useEffect } from 'react'
import { getABTestVariant, trackABTestConversion, analytics } from '@/lib/analytics'

interface ABTestDiscountProps {
  onDiscountChange: (discount: number, code: string) => void
}

export default function ABTestDiscount({ onDiscountChange }: ABTestDiscountProps) {
  const [variant, setVariant] = useState<'A' | 'B'>('A')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const testVariant = getABTestVariant('exit_intent_discount')
    setVariant(testVariant)
    
    // Apply discount based on variant
    if (testVariant === 'A') {
      // Variant A: 10% discount
      onDiscountChange(10, 'WELCOME10')
    } else {
      // Variant B: 15% discount
      onDiscountChange(15, 'WELCOME15')
    }
  }, [onDiscountChange])

  if (!mounted) return null

  return null // This component just handles A/B testing logic
}

// A/B Test for discount messaging
export const getDiscountMessage = (variant: 'A' | 'B'): { title: string; description: string; code: string; discount: number } => {
  if (variant === 'A') {
    return {
      title: '10% OFF',
      description: 'Get an exclusive discount on your first order! Use code WELCOME10',
      code: 'WELCOME10',
      discount: 10,
    }
  } else {
    return {
      title: '15% OFF',
      description: 'Special offer just for you! Use code WELCOME15 and save more!',
      code: 'WELCOME15',
      discount: 15,
    }
  }
}

// Track discount code application with A/B test
export const trackDiscountApplication = (code: string, discount: number) => {
  const variant = code === 'WELCOME10' ? 'A' : 'B'
  trackABTestConversion('exit_intent_discount', variant, 'applied')
  analytics.discountCodeApplied(code, discount)
}

