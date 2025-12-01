'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Save, FileText, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingButton } from '@clothing-shop/ui'
import ImageUpload from '@/components/ImageUpload'

export default function AdminContentPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [activeTab, setActiveTab] = useState('banners')
  const [heroBanners, setHeroBanners] = useState<any[]>([])
  const [instagramPosts, setInstagramPosts] = useState<any[]>([])
  const [facebookPosts, setFacebookPosts] = useState<any[]>([])
  const [aboutContent, setAboutContent] = useState<any>(null)
  const [contactContent, setContactContent] = useState<any>(null)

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

      // Fetch Instagram
      try {
        const instaRes = await api.get('/content/instagram-feed')
        if (instaRes.data?.data?.posts) {
          setInstagramPosts(instaRes.data.data.posts)
        }
      } catch (e) {}

      // Fetch Facebook
      try {
        const fbRes = await api.get('/content/facebook-feed')
        if (fbRes.data?.data?.posts) {
          setFacebookPosts(fbRes.data.data.posts)
        }
      } catch (e) {}

      // Fetch About page content
      try {
        const aboutRes = await api.get('/content/about-page')
        if (aboutRes.data?.data) {
          setAboutContent(aboutRes.data.data)
        }
      } catch (e) {}

      // Fetch Contact page content
      try {
        const contactRes = await api.get('/content/contact-page')
        if (contactRes.data?.data) {
          setContactContent(contactRes.data.data)
        }
      } catch (e) {}
    } catch (error) {
      console.error('Error fetching content:', error)
    }
  }

  const saveContent = async (key: string, data: any, type: string = 'banner') => {
    try {
      await api.post(`/content/${key}`, { type, data })
      toast.success('Content saved successfully')
      // Refresh the content after saving
      if (key === 'instagram-feed') {
        try {
          const instaRes = await api.get('/content/instagram-feed')
          if (instaRes.data?.data?.posts) {
            setInstagramPosts(instaRes.data.data.posts)
          }
        } catch (e) {
          console.error('Error refreshing Instagram feed:', e)
        }
      } else if (key === 'facebook-feed') {
        try {
          const fbRes = await api.get('/content/facebook-feed')
          if (fbRes.data?.data?.posts) {
            setFacebookPosts(fbRes.data.data.posts)
          }
        } catch (e) {
          console.error('Error refreshing Facebook feed:', e)
        }
      } else if (key === 'about-page') {
        try {
          const aboutRes = await api.get('/content/about-page')
          if (aboutRes.data?.data) {
            setAboutContent(aboutRes.data.data)
          }
        } catch (e) {
          console.error('Error refreshing About page:', e)
        }
      } else if (key === 'contact-page') {
        try {
          const contactRes = await api.get('/content/contact-page')
          if (contactRes.data?.data) {
            setContactContent(contactRes.data.data)
          }
        } catch (e) {
          console.error('Error refreshing Contact page:', e)
        }
      }
    } catch (error: any) {
      console.error('Error saving content:', error)
      toast.error(error.response?.data?.message || 'Failed to save content')
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
          <FileText className="w-6 h-6 text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Content Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage banners, social media posts, and other content</p>
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-2 mb-6 flex gap-2">
        <button
          onClick={() => setActiveTab('banners')}
          className={`px-6 py-3 rounded-xl font-semibold transition-all ${
            activeTab === 'banners' 
              ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg' 
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          Hero Banners
        </button>
        <button
          onClick={() => setActiveTab('integrations')}
          className={`px-6 py-3 rounded-xl font-semibold transition-all ${
            activeTab === 'integrations' 
              ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg' 
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          Integrations
        </button>
        <button
          onClick={() => setActiveTab('pages')}
          className={`px-6 py-3 rounded-xl font-semibold transition-all ${
            activeTab === 'pages' 
              ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg' 
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          Pages
        </button>
      </div>

      {activeTab === 'banners' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Hero Banners</h2>
          <BannerEditor banners={heroBanners} onSave={(banners) => saveContent('hero-banners', banners)} />
        </div>
      )}

      {activeTab === 'integrations' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 space-y-8">
          {/* Instagram Posts */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Instagram Posts</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Add your Instagram posts to display on your website. Upload images and add links to your Instagram posts.
            </p>
            <InstagramPostEditor posts={instagramPosts} onSave={(posts: any) => saveContent('instagram-feed', { posts })} />
          </div>

          {/* Facebook Posts */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
            <h2 className="text-2xl font-bold mb-4">Facebook Posts</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Add your Facebook posts to display on your website. Upload images and add links to your Facebook posts.
            </p>
            <FacebookPostEditor posts={facebookPosts} onSave={(posts: any) => saveContent('facebook-feed', { posts })} />
          </div>
        </div>
      )}

      {activeTab === 'pages' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 space-y-8">
          {/* About Page */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">About Page</h2>
            <AboutPageEditor content={aboutContent} onSave={(data: any) => saveContent('about-page', data, 'page')} />
          </div>

          {/* Contact Page */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">Contact Page</h2>
            <ContactPageEditor content={contactContent} onSave={(data: any) => saveContent('contact-page', data, 'page')} />
          </div>
        </div>
      )}
    </div>
  )
}

function BannerEditor({ banners, onSave }: { banners: any[], onSave: (banners: any[]) => void }) {
  const MAX_BANNERS = 3
  
  // Initialize with exactly 3 banners (fill empty slots if needed)
  const initializeBanners = () => {
    const existingBanners = banners.length ? banners : []
    const defaultBanner = {
      title: '',
      subtitle: '',
      image: '',
      link: '/products',
      buttonText: 'Shop Now'
    }
    
    // Ensure we have exactly MAX_BANNERS banners
    const filledBanners = [...existingBanners]
    while (filledBanners.length < MAX_BANNERS) {
      filledBanners.push({ ...defaultBanner })
    }
    // Limit to MAX_BANNERS if somehow more exist
    return filledBanners.slice(0, MAX_BANNERS)
  }
  
  const [localBanners, setLocalBanners] = useState(initializeBanners())
  const [isSaving, setIsSaving] = useState(false)
  
  const handleSave = async () => {
    setIsSaving(true)
    try {
      // Only save banners that have at least an image or title
      const bannersToSave = localBanners.filter(banner => banner.image || banner.title)
      await onSave(bannersToSave)
    } finally {
      setIsSaving(false)
    }
  }

  const addBanner = () => {
    if (localBanners.length < MAX_BANNERS) {
      setLocalBanners([...localBanners, {
        title: '',
        subtitle: '',
        image: '',
        link: '/products',
        buttonText: 'Shop Now'
      }])
    }
  }

  const removeBanner = (index: number) => {
    if (localBanners.length > 1) {
      const newBanners = localBanners.filter((_: any, i: number) => i !== index)
      // Ensure we always have at least one banner slot
      while (newBanners.length < MAX_BANNERS) {
        newBanners.push({
          title: '',
          subtitle: '',
          image: '',
          link: '/products',
          buttonText: 'Shop Now'
        })
      }
      setLocalBanners(newBanners.slice(0, MAX_BANNERS))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Manage up to {MAX_BANNERS} hero banners. These will be displayed as a carousel on your homepage.
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
            Active banners: {localBanners.filter(b => b.image || b.title).length} / {MAX_BANNERS}
          </p>
        </div>
        {localBanners.length < MAX_BANNERS && (
          <button
            onClick={addBanner}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus size={18} />
            Add Banner
          </button>
        )}
      </div>

      {localBanners.map((banner: any, index: number) => (
        <div key={index} className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30 space-y-4 relative">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Banner {index + 1}
            </h3>
            {localBanners.length > 1 && (
              <button
                onClick={() => removeBanner(index)}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                aria-label="Remove banner"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Banner Title
            </label>
            <input
              type="text"
              placeholder="Enter banner title"
              value={banner.title}
              onChange={(e) => {
                const newBanners = [...localBanners]
                newBanners[index].title = e.target.value
                setLocalBanners(newBanners)
              }}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Banner Subtitle
            </label>
            <input
              type="text"
              placeholder="Enter banner subtitle"
              value={banner.subtitle}
              onChange={(e) => {
                const newBanners = [...localBanners]
                newBanners[index].subtitle = e.target.value
                setLocalBanners(newBanners)
              }}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Banner Image *
            </label>
            <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4">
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
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              📐 Recommended size: <strong>1920px × 700px</strong> (or 2560px × 700px for high-DPI displays). 
              Aspect ratio: ~2.74:1. The image will be displayed full-width with a height of 600px (mobile) or 700px (desktop).
              <br />
              💡 <strong>Tip:</strong> For images with people, place faces/heads in the upper portion of the image as the banner focuses on the top area to preserve heads.
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Link URL
            </label>
            <input
              type="text"
              placeholder="/products or https://example.com"
              value={banner.link}
              onChange={(e) => {
                const newBanners = [...localBanners]
                newBanners[index].link = e.target.value
                setLocalBanners(newBanners)
              }}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Button Text
            </label>
            <input
              type="text"
              placeholder="Shop Now"
              value={banner.buttonText}
              onChange={(e) => {
                const newBanners = [...localBanners]
                newBanners[index].buttonText = e.target.value
                setLocalBanners(newBanners)
              }}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
            />
          </div>
        </div>
      ))}
      
      <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          <p>💡 Tip: Upload at least one banner image for each banner to display it on the homepage.</p>
          <p className="text-xs mt-1">📐 Recommended image size: 1920px × 700px (aspect ratio ~2.74:1) for optimal display.</p>
        </div>
        <LoadingButton
          onClick={handleSave}
          isLoading={isSaving}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          Save Banners
        </LoadingButton>
      </div>
    </div>
  )
}

function InstagramPostEditor({ posts, onSave }: { posts: any[], onSave: (posts: any[]) => void }) {
  const [localPosts, setLocalPosts] = useState(posts.length ? posts : [{
    image: '',
    link: '',
  }])
  const [isSaving, setIsSaving] = useState(false)
  
  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave(localPosts)
    } finally {
      setIsSaving(false)
    }
  }

  const addPost = () => {
    setLocalPosts([...localPosts, { image: '', link: '' }])
  }

  const removePost = (index: number) => {
    const newPosts = localPosts.filter((_: any, i: number) => i !== index)
    setLocalPosts(newPosts.length ? newPosts : [{ image: '', link: '' }])
  }

  return (
    <div className="space-y-6">
      {localPosts.map((post: any, index: number) => (
        <div key={index} className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Post {index + 1}</h4>
            {localPosts.length > 1 && (
              <button
                onClick={() => removePost(index)}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                aria-label="Remove post"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
          
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Post Image *
              </label>
            <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4">
              <ImageUpload
                images={post.image ? [{ url: post.image, alt: `Instagram post ${index + 1}` }] : []}
                onChange={(images) => {
                  const newPosts = [...localPosts]
                  newPosts[index].image = images[0]?.url || ''
                  setLocalPosts(newPosts)
                }}
                multiple={false}
                folder="instagram"
                maxImages={1}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Upload the image from your Instagram post
            </p>
          </div>
          
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Instagram Post URL *
              </label>
              <input
              type="url"
              placeholder="https://instagram.com/p/ABC123..."
              value={post.link}
                onChange={(e) => {
                const newPosts = [...localPosts]
                newPosts[index].link = e.target.value
                setLocalPosts(newPosts)
              }}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Paste the direct link to your Instagram post (right-click on post → Copy Link)
            </p>
          </div>
        </div>
      ))}
      
      <button
        onClick={addPost}
        className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-primary-500 dark:hover:border-primary-600 transition-colors flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
      >
        <Plus size={20} />
        Add Another Post
      </button>
      
      <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
        <LoadingButton
          onClick={handleSave}
          isLoading={isSaving}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          Save Instagram Posts
        </LoadingButton>
      </div>
    </div>
  )
}

function FacebookPostEditor({ posts, onSave }: { posts: any[], onSave: (posts: any[]) => void }) {
  const [localPosts, setLocalPosts] = useState(posts.length ? posts : [{
    image: '',
    link: '',
  }])
  const [isSaving, setIsSaving] = useState(false)
  
  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave(localPosts)
    } finally {
      setIsSaving(false)
    }
  }

  const addPost = () => {
    setLocalPosts([...localPosts, { image: '', link: '' }])
  }

  const removePost = (index: number) => {
    const newPosts = localPosts.filter((_: any, i: number) => i !== index)
    setLocalPosts(newPosts.length ? newPosts : [{ image: '', link: '' }])
  }

  return (
    <div className="space-y-6">
      {localPosts.map((post: any, index: number) => (
        <div key={index} className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Post {index + 1}</h4>
            {localPosts.length > 1 && (
              <button
                onClick={() => removePost(index)}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                aria-label="Remove post"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Post Image *
            </label>
            <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4">
              <ImageUpload
                images={post.image ? [{ url: post.image, alt: `Facebook post ${index + 1}` }] : []}
                onChange={(images) => {
                  const newPosts = [...localPosts]
                  newPosts[index].image = images[0]?.url || ''
                  setLocalPosts(newPosts)
                }}
                multiple={false}
                folder="facebook"
                maxImages={1}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Upload the image from your Facebook post
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Facebook Post URL *
            </label>
            <input
              type="url"
              placeholder="https://facebook.com/yourpage/posts/123456..."
              value={post.link}
              onChange={(e) => {
                const newPosts = [...localPosts]
                newPosts[index].link = e.target.value
                setLocalPosts(newPosts)
              }}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Paste the direct link to your Facebook post (right-click on post → Copy Link)
            </p>
          </div>
        </div>
      ))}
      
      <button
        onClick={addPost}
        className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-primary-500 dark:hover:border-primary-600 transition-colors flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
      >
        <Plus size={20} />
        Add Another Post
      </button>
      
      <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
        <LoadingButton
          onClick={handleSave}
          isLoading={isSaving}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          Save Facebook Posts
        </LoadingButton>
      </div>
    </div>
  )
}

function AboutPageEditor({ content, onSave }: { content: any, onSave: (data: any) => void }) {
  const defaultContent = {
    hero: {
      badge: 'About Our Brand',
      title: 'Fashion That',
      titleHighlight: 'Speaks to You',
      description: 'We\'re more than just a clothing store. We\'re your style partner, committed to bringing you the latest trends, premium quality, and exceptional service that makes you look and feel amazing.',
    },
    story: {
      heading: 'Our Story',
      subheading: 'From a small vision to a trusted fashion destination',
      title: 'Where It All Began',
      paragraph1: 'Founded with a passion for fashion and a vision to make style accessible to everyone, our journey began with a simple belief: everyone deserves to look and feel their best, regardless of their budget.',
      paragraph2: 'What started as a small boutique has grown into a trusted online destination for fashion enthusiasts across the country. We\'ve stayed true to our core values while continuously evolving to meet the changing needs of our customers.',
    },
    mission: {
      heading: 'Our Mission',
      description: 'To empower individuals to express their unique style through high-quality, affordable fashion. We believe that fashion is a form of self-expression, and everyone should have access to clothing that makes them feel confident and beautiful.',
    },
    cta: {
      heading: 'Ready to Find Your Perfect Style?',
      description: 'Join thousands of satisfied customers and discover fashion that truly represents you.',
    },
  }

  const [localContent, setLocalContent] = useState(content || defaultContent)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (content) {
      setLocalContent({ ...defaultContent, ...content })
    }
  }, [content])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave(localContent)
    } finally {
      setIsSaving(false)
    }
  }

  const updateNested = (path: string[], value: any) => {
    const newContent = { ...localContent }
    let current: any = newContent
    for (let i = 0; i < path.length - 1; i++) {
      current = current[path[i]] = { ...current[path[i]] }
    }
    current[path[path.length - 1]] = value
    setLocalContent(newContent)
  }

  return (
    <div className="space-y-8">
      <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Hero Section</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Badge Text</label>
            <input
              type="text"
              value={localContent.hero?.badge || ''}
              onChange={(e) => updateNested(['hero', 'badge'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Title</label>
            <input
              type="text"
              value={localContent.hero?.title || ''}
              onChange={(e) => updateNested(['hero', 'title'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Title Highlight</label>
            <input
              type="text"
              value={localContent.hero?.titleHighlight || ''}
              onChange={(e) => updateNested(['hero', 'titleHighlight'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Description</label>
            <textarea
              value={localContent.hero?.description || ''}
              onChange={(e) => updateNested(['hero', 'description'], e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
            />
          </div>
        </div>
      </div>

      <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Our Story Section</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Heading</label>
            <input
              type="text"
              value={localContent.story?.heading || ''}
              onChange={(e) => updateNested(['story', 'heading'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Subheading</label>
            <input
              type="text"
              value={localContent.story?.subheading || ''}
              onChange={(e) => updateNested(['story', 'subheading'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Title</label>
            <input
              type="text"
              value={localContent.story?.title || ''}
              onChange={(e) => updateNested(['story', 'title'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Paragraph 1</label>
            <textarea
              value={localContent.story?.paragraph1 || ''}
              onChange={(e) => updateNested(['story', 'paragraph1'], e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Paragraph 2</label>
            <textarea
              value={localContent.story?.paragraph2 || ''}
              onChange={(e) => updateNested(['story', 'paragraph2'], e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
            />
          </div>
        </div>
      </div>

      <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Mission Section</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Heading</label>
            <input
              type="text"
              value={localContent.mission?.heading || ''}
              onChange={(e) => updateNested(['mission', 'heading'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Description</label>
            <textarea
              value={localContent.mission?.description || ''}
              onChange={(e) => updateNested(['mission', 'description'], e.target.value)}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
            />
          </div>
        </div>
      </div>

      <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Call to Action Section</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Heading</label>
            <input
              type="text"
              value={localContent.cta?.heading || ''}
              onChange={(e) => updateNested(['cta', 'heading'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Description</label>
            <textarea
              value={localContent.cta?.description || ''}
              onChange={(e) => updateNested(['cta', 'description'], e.target.value)}
              rows={2}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
        <LoadingButton
          onClick={handleSave}
          isLoading={isSaving}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          Save About Page
        </LoadingButton>
      </div>
    </div>
  )
}

function ContactPageEditor({ content, onSave }: { content: any, onSave: (data: any) => void }) {
  const defaultContent = {
    hero: {
      badge: 'Get in Touch',
      title: 'We\'d Love to',
      titleHighlight: 'Hear from You',
      description: 'Have a question, feedback, or just want to say hello? We\'re here to help and would love to hear from you.',
    },
    contactMethods: [
      { icon: 'Mail', title: 'Email Us', description: 'Send us an email anytime', contact: 'support@thenorthweave.com', link: 'mailto:support@thenorthweave.com', color: 'bg-blue-500' },
      { icon: 'Phone', title: 'Call Us', description: 'Mon to Fri 9am to 6pm', contact: '+94 77 123 4567', link: 'tel:+94771234567', color: 'bg-green-500' },
      { icon: 'MapPin', title: 'Visit Us', description: 'Come say hello at our office', contact: '123 Fashion St, Colombo, Sri Lanka', link: 'https://www.google.com/maps', color: 'bg-purple-500' },
      { icon: 'Clock', title: 'Business Hours', description: 'We\'re here to help', contact: 'Mon - Sat: 9:00 AM - 8:00 PM', link: '#', color: 'bg-orange-500' },
    ],
    map: {
      address: '123 Fashion St, Colombo, Sri Lanka',
      mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31465.03767266622!2d80.00782707374916!3d9.669956936817975!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3afe5418ed6c1b2b%3A0x7915bb4278791116!2sNallur%20Kandaswamy%20Devasthanam!5e0!3m2!1sen!2slk!4v1763812771369!5m2!1sen!2slk',
      description: 'Visit us at our physical location. We\'re here to help you find the perfect outfit!',
    },
    faqs: {
      heading: 'Frequently Asked Questions',
      subheading: 'Quick answers to common questions',
      items: [
        { question: 'How can I track my order?', answer: 'Once your order is shipped, you\'ll receive a tracking number via email. You can use this number to track your package on our website or the carrier\'s website.' },
        { question: 'What is your return policy?', answer: 'We offer a 30-day return policy. Items must be unworn, unwashed, and in original condition with tags attached. Returns are free for orders over Rs. 5,000.' },
        { question: 'Do you offer international shipping?', answer: 'Currently, we ship within Sri Lanka. We\'re working on expanding our shipping to international destinations. Stay tuned for updates!' },
        { question: 'How can I change or cancel my order?', answer: 'You can change or cancel your order within 24 hours of placing it. After that, please contact our customer service team, and we\'ll do our best to accommodate your request.' },
      ],
    },
    cta: {
      heading: 'Still Have Questions?',
      description: 'Don\'t hesitate to reach out. Our friendly team is always ready to help you find exactly what you\'re looking for.',
    },
  }

  const [localContent, setLocalContent] = useState(content || defaultContent)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (content) {
      setLocalContent({ ...defaultContent, ...content })
    }
  }, [content])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave(localContent)
    } finally {
      setIsSaving(false)
    }
  }

  const updateNested = (path: string[], value: any) => {
    const newContent = { ...localContent }
    let current: any = newContent
    for (let i = 0; i < path.length - 1; i++) {
      if (Array.isArray(current[path[i]])) {
        current = current[path[i]] = [...current[path[i]]]
      } else {
        current = current[path[i]] = { ...current[path[i]] }
      }
    }
    current[path[path.length - 1]] = value
    setLocalContent(newContent)
  }

  const updateArrayItem = (path: string[], index: number, field: string, value: any) => {
    const newContent = { ...localContent }
    let current: any = newContent
    for (const key of path) {
      current = current[key] = Array.isArray(current[key]) ? [...current[key]] : { ...current[key] }
    }
    current[index] = { ...current[index], [field]: value }
    setLocalContent(newContent)
  }

  return (
    <div className="space-y-8">
      <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Hero Section</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Badge Text</label>
            <input
              type="text"
              value={localContent.hero?.badge || ''}
              onChange={(e) => updateNested(['hero', 'badge'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Title</label>
            <input
              type="text"
              value={localContent.hero?.title || ''}
              onChange={(e) => updateNested(['hero', 'title'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Title Highlight</label>
            <input
              type="text"
              value={localContent.hero?.titleHighlight || ''}
              onChange={(e) => updateNested(['hero', 'titleHighlight'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Description</label>
            <textarea
              value={localContent.hero?.description || ''}
              onChange={(e) => updateNested(['hero', 'description'], e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
            />
          </div>
        </div>
      </div>

      <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Contact Methods</h3>
        <div className="space-y-4">
          {(localContent.contactMethods || []).map((method: any, index: number) => (
            <div key={index} className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-gray-900 dark:text-white">Method {index + 1}</h4>
                {localContent.contactMethods.length > 1 && (
                  <button
                    onClick={() => {
                      const newMethods = localContent.contactMethods.filter((_: any, i: number) => i !== index)
                      updateNested(['contactMethods'], newMethods.length ? newMethods : [defaultContent.contactMethods[0]])
                    }}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Title</label>
                  <input
                    type="text"
                    value={method.title || ''}
                    onChange={(e) => updateArrayItem(['contactMethods'], index, 'title', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Contact Info</label>
                  <input
                    type="text"
                    value={method.contact || ''}
                    onChange={(e) => updateArrayItem(['contactMethods'], index, 'contact', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Description</label>
                  <input
                    type="text"
                    value={method.description || ''}
                    onChange={(e) => updateArrayItem(['contactMethods'], index, 'description', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Link</label>
                  <input
                    type="text"
                    value={method.link || ''}
                    onChange={(e) => updateArrayItem(['contactMethods'], index, 'link', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            onClick={() => updateNested(['contactMethods'], [...(localContent.contactMethods || []), { ...defaultContent.contactMethods[0] }])}
            className="w-full py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary-500 text-gray-600 dark:text-gray-400 hover:text-primary-600 text-sm"
          >
            <Plus size={16} className="inline mr-2" />
            Add Contact Method
          </button>
        </div>
      </div>

      <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Map Section</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Address</label>
            <input
              type="text"
              value={localContent.map?.address || ''}
              onChange={(e) => updateNested(['map', 'address'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Google Maps Embed URL</label>
            <textarea
              value={localContent.map?.mapUrl || ''}
              onChange={(e) => updateNested(['map', 'mapUrl'], e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
              placeholder="Paste the Google Maps embed URL here"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Get the embed URL from Google Maps: Share → Embed a map → Copy the iframe src URL
            </p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Description</label>
            <textarea
              value={localContent.map?.description || ''}
              onChange={(e) => updateNested(['map', 'description'], e.target.value)}
              rows={2}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
            />
          </div>
        </div>
      </div>

      <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">FAQs Section</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Heading</label>
            <input
              type="text"
              value={localContent.faqs?.heading || ''}
              onChange={(e) => updateNested(['faqs', 'heading'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Subheading</label>
            <input
              type="text"
              value={localContent.faqs?.subheading || ''}
              onChange={(e) => updateNested(['faqs', 'subheading'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-900 dark:text-white">FAQ Items</label>
            {(localContent.faqs?.items || []).map((faq: any, index: number) => (
              <div key={index} className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">FAQ {index + 1}</span>
                  {localContent.faqs.items.length > 1 && (
                    <button
                      onClick={() => {
                        const newItems = localContent.faqs.items.filter((_: any, i: number) => i !== index)
                        updateNested(['faqs', 'items'], newItems.length ? newItems : [defaultContent.faqs.items[0]])
                      }}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={faq.question || ''}
                  onChange={(e) => updateArrayItem(['faqs', 'items'], index, 'question', e.target.value)}
                  placeholder="Question"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                />
                <textarea
                  value={faq.answer || ''}
                  onChange={(e) => updateArrayItem(['faqs', 'items'], index, 'answer', e.target.value)}
                  placeholder="Answer"
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm resize-none"
                />
        </div>
      ))}
            <button
              onClick={() => updateNested(['faqs', 'items'], [...(localContent.faqs?.items || []), { question: '', answer: '' }])}
              className="w-full py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary-500 text-gray-600 dark:text-gray-400 hover:text-primary-600 text-sm"
            >
              <Plus size={16} className="inline mr-2" />
              Add FAQ
            </button>
          </div>
        </div>
      </div>

      <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-900/30">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Call to Action Section</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Heading</label>
            <input
              type="text"
              value={localContent.cta?.heading || ''}
              onChange={(e) => updateNested(['cta', 'heading'], e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Description</label>
            <textarea
              value={localContent.cta?.description || ''}
              onChange={(e) => updateNested(['cta', 'description'], e.target.value)}
              rows={2}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
        <LoadingButton
          onClick={handleSave}
          isLoading={isSaving}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          Save Contact Page
        </LoadingButton>
      </div>
    </div>
  )
}

