/**
 * Email Marketing System
 * Handles newsletter subscriptions, abandoned cart, order confirmations, etc.
 */

import { api } from '@clothing-shop/utils'
import { analytics } from './analytics'

// Newsletter subscription
export const subscribeNewsletter = async (email: string, name?: string) => {
  try {
    const response = await api.post('/newsletter/subscribe', {
      email,
      name,
      source: 'website',
    })
    
    analytics.newsletterSubscribe(email)
    return { success: true, data: response.data }
  } catch (error: any) {
    console.error('Newsletter subscription error:', error)
    return { 
      success: false, 
      error: error.response?.data?.message || 'Failed to subscribe' 
    }
  }
}

// Abandoned cart email trigger
export const triggerAbandonedCartEmail = async (email: string, cartItems: any[]) => {
  try {
    const response = await api.post('/email/abandoned-cart', {
      email,
      items: cartItems,
      timestamp: new Date().toISOString(),
    })
    return { success: true, data: response.data }
  } catch (error: any) {
    console.error('Abandoned cart email error:', error)
    return { 
      success: false, 
      error: error.response?.data?.message || 'Failed to send email' 
    }
  }
}

// Order confirmation email
export const sendOrderConfirmation = async (orderId: string, email: string) => {
  try {
    const response = await api.post('/email/order-confirmation', {
      orderId,
      email,
    })
    return { success: true, data: response.data }
  } catch (error: any) {
    console.error('Order confirmation email error:', error)
    return { 
      success: false, 
      error: error.response?.data?.message || 'Failed to send email' 
    }
  }
}

// Welcome email for new customers
export const sendWelcomeEmail = async (email: string, name: string) => {
  try {
    const response = await api.post('/email/welcome', {
      email,
      name,
    })
    return { success: true, data: response.data }
  } catch (error: any) {
    console.error('Welcome email error:', error)
    return { 
      success: false, 
      error: error.response?.data?.message || 'Failed to send email' 
    }
  }
}

// Promotional email (flash sales, new arrivals)
export const sendPromotionalEmail = async (email: string, campaign: string) => {
  try {
    const response = await api.post('/email/promotional', {
      email,
      campaign,
    })
    return { success: true, data: response.data }
  } catch (error: any) {
    console.error('Promotional email error:', error)
    return { 
      success: false, 
      error: error.response?.data?.message || 'Failed to send email' 
    }
  }
}

// Email templates (for reference)
export const emailTemplates = {
  welcome: {
    subject: 'Welcome to The North Weave! 🎉',
    body: `
      Hi {{name}},
      
      Welcome to The North Weave! We're excited to have you join our fashion community.
      
      As a welcome gift, use code WELCOME10 for 10% off your first order!
      
      Start shopping: {{shopUrl}}
      
      Happy shopping!
      The North Weave Team
    `,
  },
  abandonedCart: {
    subject: 'You left items in your cart! 🛒',
    body: `
      Hi there,
      
      We noticed you left some items in your cart. Don't miss out!
      
      {{cartItems}}
      
      Complete your purchase: {{checkoutUrl}}
      
      Use code SAVE10 for an extra 10% off!
      
      The North Weave Team
    `,
  },
  orderConfirmation: {
    subject: 'Order Confirmation - {{orderId}}',
    body: `
      Hi {{name}},
      
      Thank you for your order!
      
      Order #{{orderId}}
      Total: {{total}}
      
      We'll send you tracking information once your order ships.
      
      View order: {{orderUrl}}
      
      The North Weave Team
    `,
  },
  flashSale: {
    subject: '🔥 Flash Sale: Up to 50% OFF!',
    body: `
      Hi {{name}},
      
      Don't miss our flash sale! Up to 50% off on selected items.
      
      Shop now: {{saleUrl}}
      
      Use code FLASH50 for maximum savings!
      
      Sale ends in 24 hours!
      
      The North Weave Team
    `,
  },
}

