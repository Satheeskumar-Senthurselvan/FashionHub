'use client'

import { useEffect, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { initGA, trackPageView } from '@/lib/analytics'
import { getSetting } from '@/lib/settings'

export default function GoogleAnalytics() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [gaTrackingId, setGaTrackingId] = useState<string>('')

  useEffect(() => {
    // Fetch GA tracking ID from settings
    getSetting('gaTrackingId', process.env.NEXT_PUBLIC_GA_TRACKING_ID || '').then((id) => {
      if (id) {
        setGaTrackingId(id)
        // Initialize GA with the tracking ID from settings
        initGA(id)
      }
    })
  }, [])

  useEffect(() => {
    // Track page views on route change (only if GA is initialized)
    if (gaTrackingId) {
      const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '')
      trackPageView(url)
    }
  }, [pathname, searchParams, gaTrackingId])

  return null
}

