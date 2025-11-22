import { Metadata } from 'next'
import HeroBanner from '@/components/home/HeroBanner'
import FeaturedProducts from '@/components/home/FeaturedProducts'
import NewArrivals from '@/components/home/NewArrivals'
import BestSellers from '@/components/home/BestSellers'
import Testimonials from '@/components/home/Testimonials'
import Newsletter from '@/components/home/Newsletter'
import InstagramFeed from '@/components/home/InstagramFeed'
import SpotifyPlaylist from '@/components/home/SpotifyPlaylist'
import { generateTitle, generateDescription, generateCanonical } from '@/lib/seo'

export const metadata: Metadata = {
  title: generateTitle(),
  description: generateDescription('Shop the latest fashion trends. Discover premium clothing, accessories, and style essentials. Free shipping on orders over $50. New arrivals every week!'),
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
    <div className="space-y-16">
      <HeroBanner />
      <FeaturedProducts />
      <NewArrivals />
      <BestSellers />
      <Testimonials />
      <div className="container mx-auto px-4 grid md:grid-cols-2 gap-8">
        <SpotifyPlaylist />
        <InstagramFeed />
      </div>
      <Newsletter />
    </div>
  )
}
