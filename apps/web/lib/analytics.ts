/**
 * Analytics Tracking System
 * Tracks conversions, user behavior, and key metrics
 */

// Google Analytics 4 Configuration
export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID || ''

// Initialize Google Analytics (with optional tracking ID from settings)
export const initGA = (trackingId?: string) => {
  const id = trackingId || GA_TRACKING_ID
  if (typeof window !== 'undefined' && id) {
    // Check if already initialized
    if ((window as any).gtag && (window as any).gaInitialized) {
      return
    }

    // Load gtag script
    const script1 = document.createElement('script')
    script1.async = true
    script1.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
    document.head.appendChild(script1)

    // Initialize gtag
    const script2 = document.createElement('script')
    script2.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${id}', {
        page_path: window.location.pathname,
      });
    `
    document.head.appendChild(script2)
    ;(window as any).gaInitialized = true
  }
}

// Track page views
export const trackPageView = (url: string, trackingId?: string) => {
  const id = trackingId || GA_TRACKING_ID
  if (typeof window !== 'undefined' && (window as any).gtag && id) {
    ;(window as any).gtag('config', id, {
      page_path: url,
    })
  }
}

// Track custom events
export const trackEvent = (
  action: string,
  category: string,
  label?: string,
  value?: number
) => {
  if (typeof window !== 'undefined') {
    // Google Analytics
    if ((window as any).gtag) {
      ;(window as any).gtag('event', action, {
        event_category: category,
        event_label: label,
        value: value,
      })
    }

    // Custom analytics (send to your API) - fail silently if endpoint doesn't exist
    // Only send in production or if endpoint is configured
    if (typeof fetch !== 'undefined' && process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === 'true') {
      fetch('/api/analytics/track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action,
          category,
          label,
          value,
          url: window.location.href,
          timestamp: new Date().toISOString(),
        }),
      }).catch(() => {
        // Silently fail if API is not available - this is expected in development
      })
    }
  }
}

// Conversion Tracking Events
export const analytics = {
  // Product interactions
  productView: (productId: string, productName: string, price: number) => {
    trackEvent('view_item', 'product', productName, price)
    trackEvent('view_item', 'ecommerce', productId)
  },

  productClick: (productId: string, productName: string) => {
    trackEvent('select_item', 'product', productName)
  },

  addToCart: (productId: string, productName: string, price: number, quantity: number = 1) => {
    trackEvent('add_to_cart', 'ecommerce', productName, price * quantity)
    trackEvent('add_to_cart', 'conversion', `${productId}-${quantity}`)
  },

  removeFromCart: (productId: string, productName: string) => {
    trackEvent('remove_from_cart', 'ecommerce', productName)
  },

  // Checkout events
  beginCheckout: (value: number, items: number) => {
    trackEvent('begin_checkout', 'ecommerce', `${items} items`, value)
  },

  addPaymentInfo: (value: number) => {
    trackEvent('add_payment_info', 'ecommerce', 'payment', value)
  },

  purchase: (orderId: string, value: number, items: number, discount?: number) => {
    trackEvent('purchase', 'conversion', orderId, value)
    trackEvent('purchase', 'ecommerce', `${items} items`, value)
    if (discount) {
      trackEvent('discount_applied', 'conversion', orderId, discount)
    }
  },

  // Discount code events
  discountCodeViewed: (code: string) => {
    trackEvent('view_discount_code', 'promotion', code)
  },

  discountCodeApplied: (code: string, discount: number) => {
    trackEvent('apply_discount_code', 'conversion', code, discount)
    trackEvent('discount_code_success', 'promotion', code)
  },

  discountCodeFailed: (code: string) => {
    trackEvent('discount_code_failed', 'promotion', code)
  },

  // Exit intent
  exitIntentShown: () => {
    trackEvent('exit_intent_shown', 'conversion', 'popup')
  },

  exitIntentClicked: (action: string) => {
    trackEvent('exit_intent_clicked', 'conversion', action)
  },

  // Quick checkout
  quickCheckoutInitiated: (productId: string) => {
    trackEvent('quick_checkout', 'conversion', productId)
  },

  // Product recommendations
  recommendationClick: (productId: string, position: number) => {
    trackEvent('select_item', 'recommendation', productId, position)
  },

  // Urgency indicators
  urgencyIndicatorShown: (type: string, productId: string) => {
    trackEvent('urgency_shown', 'conversion', `${type}-${productId}`)
  },

  // Wishlist
  addToWishlist: (productId: string) => {
    trackEvent('add_to_wishlist', 'engagement', productId)
  },

  removeFromWishlist: (productId: string) => {
    trackEvent('remove_from_wishlist', 'engagement', productId)
  },

  // Search
  search: (query: string, results: number) => {
    trackEvent('search', 'engagement', query, results)
  },

  // Newsletter
  newsletterSubscribe: (email: string) => {
    trackEvent('newsletter_subscribe', 'engagement', email)
  },

  // Social sharing
  socialShare: (platform: string, productId?: string) => {
    trackEvent('share', 'social', platform, productId ? 1 : 0)
  },

  // Promotional banner
  bannerClick: (bannerId: string, link?: string) => {
    trackEvent('banner_click', 'promotion', bannerId)
  },
  bannerClicked: (bannerId: string) => {
    trackEvent('banner_click', 'promotion', bannerId)
  },

  // Live visitor count
  liveVisitorView: () => {
    trackEvent('live_visitor_view', 'engagement', 'social_proof')
  },
}

// A/B Testing Helper
export const getABTestVariant = (testName: string): 'A' | 'B' => {
  if (typeof window === 'undefined') return 'A'
  
  const storageKey = `ab_test_${testName}`
  const stored = localStorage.getItem(storageKey)
  
  if (stored) {
    return stored as 'A' | 'B'
  }
  
  // Randomly assign variant (50/50 split)
  const variant = Math.random() < 0.5 ? 'A' : 'B'
  localStorage.setItem(storageKey, variant)
  
  // Track assignment
  trackEvent('ab_test_assigned', 'testing', `${testName}-${variant}`)
  
  return variant
}

// Track A/B test conversion
export const trackABTestConversion = (testName: string, variant: 'A' | 'B', action: string) => {
  trackEvent('ab_test_conversion', 'testing', `${testName}-${variant}-${action}`)
}

// A/B Test for discount messaging
export const getDiscountMessage = (variant: 'A' | 'B'): { title: string; description: string; code: string; discount: number } => {
  if (variant === 'A') {
    return {
      title: '10% OFF',
      description: 'Get an exclusive discount on your first order! Use code',
      code: 'WELCOME10',
      discount: 10,
    }
  } else {
    return {
      title: '15% OFF',
      description: 'Special offer just for you! Use code',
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

