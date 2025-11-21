import HeroBanner from '@/components/home/HeroBanner'
import FeaturedProducts from '@/components/home/FeaturedProducts'
import NewArrivals from '@/components/home/NewArrivals'
import BestSellers from '@/components/home/BestSellers'
import Testimonials from '@/components/home/Testimonials'
import Newsletter from '@/components/home/Newsletter'
import InstagramFeed from '@/components/home/InstagramFeed'
import SpotifyPlaylist from '@/components/home/SpotifyPlaylist'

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

