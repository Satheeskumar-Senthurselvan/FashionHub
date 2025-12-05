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

      {/* Quick Stats Bar */}
      <section className="py-8 bg-gradient-to-r from-primary-600 to-purple-600 text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl md:text-3xl font-semibold mb-1">50K+</div>
              <div className="text-xs md:text-sm text-white/90">Happy Customers</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-semibold mb-1">10K+</div>
              <div className="text-xs md:text-sm text-white/90">Products</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-semibold mb-1">4.9/5</div>
              <div className="text-xs md:text-sm text-white/90">Rating</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-semibold mb-1">24/7</div>
              <div className="text-xs md:text-sm text-white/90">Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Flash Sales Section */}
      <FlashSales />

      {/* Featured Products Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <FeaturedProducts />
        </div>
      </section>

      {/* Categories Showcase Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-semibold mb-3 text-gray-900 dark:text-white">
              Shop by Category
            </h2>
            <p className="text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Explore our curated collections designed for every style and occasion
            </p>
          </div>
          {/* Categories will be dynamically loaded */}
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <NewArrivals />
        </div>
      </section>


      {/* Best Sellers Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <BestSellers />
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4">
          <Testimonials />
        </div>
      </section>

      {/* Social Media Section - Instagram & Facebook */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            <InstagramFeed />
            <FacebookFeed />
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 via-primary-700 to-purple-600 text-white">
        <div className="container mx-auto px-4">
          <Newsletter />
        </div>
      </section>
    </div>
  )
}
