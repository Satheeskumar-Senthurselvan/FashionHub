import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@clothing-shop/ui'
import { Toaster } from 'react-hot-toast'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import StructuredData from '@/components/seo/StructuredData'
import PromotionalBanners from '@/components/marketing/PromotionalBanners'
import PopupPromotion from '@/components/marketing/PopupPromotion'
import LiveVisitorCount from '@/components/marketing/LiveVisitorCount'
import TrustBadges from '@/components/marketing/TrustBadges'
import AbandonedCartTracker from '@/components/marketing/AbandonedCartTracker'
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics'
import { SettingsProvider } from '@/components/marketing/SettingsProvider'
import {
  generateOrganizationSchema,
  generateWebSiteSchema,
} from '@/lib/seo'

const poppins = Poppins({ 
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap', // Optimize font loading
  preload: true,
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thenorthweave.com'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'The North Weave - Premium Fashion & Style',
    template: '%s | The North Weave',
  },
  description: 'Discover the latest trends in fashion. Shop premium clothing, accessories, and style essentials. Free shipping on orders over Rs. 5,000.',
  keywords: [
    'fashion',
    'clothing',
    'apparel',
    'style',
    'trends',
    'online shopping',
    'fashion store',
    'clothing shop',
    'the north weave',
    'premium fashion',
    'sri lanka fashion',
  ],
  authors: [{ name: 'The North Weave' }],
  creator: 'The North Weave',
  publisher: 'The North Weave',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'The North Weave',
    title: 'The North Weave - Premium Fashion & Style',
    description: 'Discover the latest trends in fashion. Shop premium clothing, accessories, and style essentials.',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'The North Weave - Premium Fashion Store',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The North Weave - Premium Fashion & Style',
    description: 'Discover the latest trends in fashion. Shop premium clothing, accessories, and style essentials.',
    images: ['/images/og-image.jpg'],
    creator: '@thenorthweave',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    // Add your Google Search Console verification code here
    // Get it from: https://search.google.com/search-console
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || '',
    // yandex: 'your-yandex-verification-code',
    // yahoo: 'your-yahoo-verification-code',
  },
  alternates: {
    canonical: siteUrl,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const structuredData = [
    generateOrganizationSchema(),
    generateWebSiteSchema(),
  ]

  return (
    <html lang="en" suppressHydrationWarning>
    <body className={poppins.className}>
      <SettingsProvider>
        <GoogleAnalytics />
        <StructuredData data={structuredData} />
        <ThemeProvider>
          <div className="flex flex-col min-h-screen">
            <PromotionalBanners />
            <Header />
            <main className="flex-grow">
              {children}
            </main>
            <TrustBadges />
            <Footer />
            <LiveVisitorCount />
            <PopupPromotion />
            <AbandonedCartTracker />
        </div>
        <Toaster 
          position="top-right"
          containerStyle={{
            zIndex: 9999,
          }}
          toastOptions={{
            duration: 4000,
            style: {
              background: '#333',
              color: '#fff',
              borderRadius: '10px',
              padding: '16px',
              zIndex: 9999,
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </ThemeProvider>
      </SettingsProvider>
    </body>
    </html>
  )
}

