import { Metadata } from 'next'

export const dynamic = 'force-dynamic'
import HeroBanner from '@/components/home/HeroBanner'
import FeaturedProducts from '@/components/home/FeaturedProducts'
import NewArrivals from '@/components/home/NewArrivals'
import BestSellers from '@/components/home/BestSellers'
import Testimonials from '@/components/home/Testimonials'
import Newsletter from '@/components/home/Newsletter'
import InstagramFeed from '@/components/home/InstagramFeed'
import FacebookFeed from '@/components/home/FacebookFeed'
import FlashSales from '@/components/marketing/FlashSales'
import CategoriesShowcase from '@/components/home/CategoriesShowcase'
import { generateTitle, generateDescription, generateCanonical } from '@/lib/seo'

export const metadata: Metadata = {
  title: generateTitle(),
  description: generateDescription('Shop the latest fashion trends. Discover premium clothing, accessories, and style essentials. Free shipping on orders over Rs. 5,000. New arrivals every week!'),
  keywords: ['fashion', 'clothing', 'online shopping', 'fashion store', 'trends', 'style', 'apparel'],
  openGraph: {
    title: generateTitle(),
    description: generateDescription('Shop the latest fashion trends. Discover premium clothing, accessories, and style essentials.'),
    url: generateCanonical('/'),
    type: 'website',
  },
  alternates: {
    canonical: generateCanonical('/'),
  },
}

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Hero Banner Section - Full Width */}
      <section className="relative">
        <HeroBanner />
      </section>

      {/* Flash Sales Section */}
      <div className="pt-8">
        <FlashSales />
      </div>

      {/* Featured Products Section */}
      <section className="py-12 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <FeaturedProducts />
        </div>
      </section>

      {/* Categories Showcase Section */}
      <section className="py-12 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-semibold mb-3 text-gray-900 dark:text-white">
              Shop by Category
            </h2>
            <div className="w-24 h-1 bg-primary-600 mx-auto mb-10" />
          </div>
          <CategoriesShowcase />
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="py-12 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <NewArrivals />
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="py-12 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <BestSellers />
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-12 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4">
          <Testimonials />
        </div>
      </section>

      {/* Social Media Section - Instagram & Facebook */}
      <section className="py-12 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            <InstagramFeed />
            <FacebookFeed />
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-12 bg-gradient-to-r from-primary-600 via-primary-700 to-purple-600 text-white">
        <div className="container mx-auto px-4">
          <Newsletter />
        </div>
      </section>
    </div>
  )
}
