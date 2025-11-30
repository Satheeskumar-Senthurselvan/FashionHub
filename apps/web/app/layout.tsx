import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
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

const inter = Inter({ subsets: ['latin'] })

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://fashionhub.com'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'FASHIONHUB - Your One-Stop Shop for Modern Fashion',
    template: '%s | FASHIONHUB',
  },
  description: 'Discover the latest trends in fashion. Shop premium clothing, accessories, and style essentials. Free shipping on orders over $50.',
  keywords: [
    'fashion',
    'clothing',
    'apparel',
    'style',
    'trends',
    'online shopping',
    'fashion store',
    'clothing shop',
    'fashion hub',
    'modern fashion',
  ],
  authors: [{ name: 'FASHIONHUB' }],
  creator: 'FASHIONHUB',
  publisher: 'FASHIONHUB',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'FASHIONHUB',
    title: 'FASHIONHUB - Your One-Stop Shop for Modern Fashion',
    description: 'Discover the latest trends in fashion. Shop premium clothing, accessories, and style essentials.',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'FASHIONHUB - Modern Fashion Store',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FASHIONHUB - Your One-Stop Shop for Modern Fashion',
    description: 'Discover the latest trends in fashion. Shop premium clothing, accessories, and style essentials.',
    images: ['/images/og-image.jpg'],
    creator: '@fashionhub',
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
    // Add your verification codes here
    // google: 'your-google-verification-code',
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
    <body className={inter.className}>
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

