'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingButton } from '@clothing-shop/ui'
import ImageUpload from '@/components/ImageUpload'

export default function AdminContentPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [activeTab, setActiveTab] = useState('banners')
  const [heroBanners, setHeroBanners] = useState<any[]>([])
  const [testimonials, setTestimonials] = useState<any[]>([])
  const [spotifyUrl, setSpotifyUrl] = useState('')
  const [instagramPosts, setInstagramPosts] = useState<any[]>([])

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchContent()
  }, [])

  const fetchContent = async () => {
    try {
      // Fetch hero banners
      try {
        const bannersRes = await api.get('/content/hero-banners')
        if (bannersRes.data?.data) {
          setHeroBanners(bannersRes.data.data)
        }
      } catch (e) {}

      // Fetch testimonials
      try {
        const testRes = await api.get('/content/testimonials')
        if (testRes.data?.data) {
          setTestimonials(testRes.data.data)
        }
      } catch (e) {}

      // Fetch Spotify
      try {
        const spotifyRes = await api.get('/content/spotify-playlist')
        if (spotifyRes.data?.data?.url) {
          setSpotifyUrl(spotifyRes.data.data.url)
        }
      } catch (e) {}

      // Fetch Instagram
      try {
        const instaRes = await api.get('/content/instagram-feed')
        if (instaRes.data?.data?.posts) {
          setInstagramPosts(instaRes.data.data.posts)
        }
      } catch (e) {}
    } catch (error) {
      console.error('Error fetching content:', error)
    }
  }

  const saveContent = async (key: string, data: any) => {
    try {
      await api.post(`/content/${key}`, { type: 'banner', data })
      toast.success('Content saved')
    } catch (error) {
      toast.error('Failed to save content')
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Content Management</h1>
      
      <div className="flex gap-2 mb-6 border-b">
        <button
          onClick={() => setActiveTab('banners')}
          className={`px-4 py-2 ${activeTab === 'banners' ? 'border-b-2 border-primary-600' : ''}`}
        >
          Hero Banners
        </button>
        <button
          onClick={() => setActiveTab('testimonials')}
          className={`px-4 py-2 ${activeTab === 'testimonials' ? 'border-b-2 border-primary-600' : ''}`}
        >
          Testimonials
        </button>
        <button
          onClick={() => setActiveTab('integrations')}
          className={`px-4 py-2 ${activeTab === 'integrations' ? 'border-b-2 border-primary-600' : ''}`}
        >
          Integrations
        </button>
      </div>

      {activeTab === 'banners' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold mb-4">Hero Banners</h2>
          <BannerEditor banners={heroBanners} onSave={(banners) => saveContent('hero-banners', banners)} />
        </div>
      )}

      {activeTab === 'testimonials' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold mb-4">Testimonials</h2>
          <TestimonialEditor testimonials={testimonials} onSave={(tests) => saveContent('testimonials', tests)} />
        </div>
      )}

      {activeTab === 'integrations' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-4">Spotify Playlist</h2>
            <input
              type="text"
              value={spotifyUrl}
              onChange={(e) => setSpotifyUrl(e.target.value)}
              placeholder="Spotify embed URL"
              className="input w-full mb-4"
            />
            <button
              onClick={() => saveContent('spotify-playlist', { url: spotifyUrl })}
              className="btn-primary flex items-center gap-2"
            >
              <Save size={20} />
              Save
            </button>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-4">Instagram Feed</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Configure Instagram feed integration (requires Instagram API setup)
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function BannerEditor({ banners, onSave }: any) {
  const [localBanners, setLocalBanners] = useState(banners.length ? banners : [{
    title: '',
    subtitle: '',
    image: '',
    link: '/products',
    buttonText: 'Shop Now'
  }])
  const [isSaving, setIsSaving] = useState(false)
  
  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave(localBanners)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      {localBanners.map((banner: any, index: number) => (
        <div key={index} className="border rounded-lg p-4 space-y-4">
          <input
            type="text"
            placeholder="Title"
            value={banner.title}
            onChange={(e) => {
              const newBanners = [...localBanners]
              newBanners[index].title = e.target.value
              setLocalBanners(newBanners)
            }}
            className="input"
          />
          <input
            type="text"
            placeholder="Subtitle"
            value={banner.subtitle}
            onChange={(e) => {
              const newBanners = [...localBanners]
              newBanners[index].subtitle = e.target.value
              setLocalBanners(newBanners)
            }}
            className="input"
          />
          <div>
            <label className="block text-sm font-medium mb-2">Banner Image</label>
            <ImageUpload
              images={banner.image ? [{ url: banner.image, alt: banner.title || '' }] : []}
              onChange={(images) => {
                const newBanners = [...localBanners]
                newBanners[index].image = images[0]?.url || ''
                setLocalBanners(newBanners)
              }}
              multiple={false}
              folder="banners"
              maxImages={1}
            />
          </div>
        </div>
      ))}
      <LoadingButton onClick={handleSave} isLoading={isSaving}>
        Save Banners
      </LoadingButton>
    </div>
  )
}

function TestimonialEditor({ testimonials, onSave }: any) {
  const [localTests, setLocalTests] = useState(testimonials.length ? testimonials : [{
    name: '',
    role: '',
    comment: '',
    rating: 5,
    image: ''
  }])
  const [isSaving, setIsSaving] = useState(false)
  
  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave(localTests)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      {localTests.map((test: any, index: number) => (
        <div key={index} className="border rounded-lg p-4 space-y-4">
          <input
            type="text"
            placeholder="Name"
            value={test.name}
            onChange={(e) => {
              const newTests = [...localTests]
              newTests[index].name = e.target.value
              setLocalTests(newTests)
            }}
            className="input"
          />
          <input
            type="text"
            placeholder="Role"
            value={test.role}
            onChange={(e) => {
              const newTests = [...localTests]
              newTests[index].role = e.target.value
              setLocalTests(newTests)
            }}
            className="input"
          />
          <textarea
            placeholder="Comment"
            value={test.comment}
            onChange={(e) => {
              const newTests = [...localTests]
              newTests[index].comment = e.target.value
              setLocalTests(newTests)
            }}
            className="input"
            rows={3}
          />
        </div>
      ))}
      <LoadingButton onClick={handleSave} isLoading={isSaving}>
        Save Testimonials
      </LoadingButton>
    </div>
  )
}

