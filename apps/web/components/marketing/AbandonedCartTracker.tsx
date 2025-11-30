'use client'

import { useEffect } from 'react'
import { useCartStore, useAuthStore } from '@clothing-shop/utils'
import { triggerAbandonedCartEmail } from '@/lib/email'

/**
 * Tracks abandoned carts and triggers email after 30 minutes
 */
export default function AbandonedCartTracker() {
  const items = useCartStore((state) => state.items)
  const { user } = useAuthStore()

  useEffect(() => {
    if (items.length === 0 || !user?.email) return

    // Set timer for 30 minutes
    const timer = setTimeout(() => {
      // Check if cart still has items (not completed)
      const currentItems = useCartStore.getState().items
      if (currentItems.length > 0) {
        // Trigger abandoned cart email
        triggerAbandonedCartEmail(user.email, currentItems)
      }
    }, 30 * 60 * 1000) // 30 minutes

    return () => clearTimeout(timer)
  }, [items, user])

  return null
}

