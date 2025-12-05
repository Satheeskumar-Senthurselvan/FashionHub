'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { api } from '@clothing-shop/utils'
import { Instagram, ExternalLink } from 'lucide-react'

export default function InstagramFeed() {
  const [feed, setFeed] = useState<any[]>([])
  const [instagramUrl, setInstagramUrl] = useState<string>('https://instagram.com')

  useEffect(() => {
    const loadData = async () => {
      await fetchInstagramUrl()
      await fetchInstagramFeed()
    }
    loadData()
  }, [])

  // Update feed links when Instagram URL changes
  useEffect(() => {
    if (feed.length > 0 && instagramUrl && instagramUrl !== 'https://instagram.com') {
      setFeed(prevFeed => prevFeed.map(post => ({ ...post, link: instagramUrl })))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instagramUrl])

  const fetchInstagramUrl = async () => {
    try {
      const response = await api.get('/content/site-settings')
      if (response.data?.data?.socialMedia?.instagram) {
        const url = response.data.data.socialMedia.instagram.trim()
        // Ensure URL is properly formatted
        let formattedUrl = url
        if (url && !url.startsWith('http')) {
          formattedUrl = `https://${url}`
        }
        setInstagramUrl(formattedUrl)
        // Update feed links if feed is already set
        if (feed.length > 0) {
          setFeed(prevFeed => prevFeed.map(post => ({ ...post, link: formattedUrl })))
        }
      }
    } catch (error: any) {
      // Silently handle errors, use default
      if (error.response?.status !== 404) {
        console.error('Error fetching Instagram URL:', error)
      }
    }
  }

  const fetchInstagramFeed = async () => {
    try {
      const response = await api.get('/content/instagram-feed')
      if (response.data?.data?.posts) {
        setFeed(response.data.data.posts)
        return
      }
    } catch (error: any) {
      // Silently handle 404s
      if (!error.silent && !error.isContent404 && error.response?.status !== 404) {
        console.error('Error fetching Instagram feed:', error)
      }
    }
    
    // In production, don't show dummy data - return empty array
    // Only show defaults in development for testing
    if (process.env.NODE_ENV === 'production') {
      setFeed([])
      return
    }
    
    // Development fallback only
    const defaultUrl = instagramUrl || 'https://instagram.com'
    setFeed([
      { image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300', link: defaultUrl },
      { image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=300', link: defaultUrl },
      { image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=300', link: defaultUrl },
      { image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=300', link: defaultUrl },
    ])
  }

  // Hide section if no feed in production
  if (feed.length === 0 && process.env.NODE_ENV === 'production') {
    return null
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <Instagram className="w-6 h-6 mr-2 text-pink-600 dark:text-pink-400" />
          <h3 className="text-2xl font-bold">Follow Us on Instagram</h3>
        </div>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white rounded-lg font-semibold transition-all text-sm shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
        >
          <ExternalLink size={16} />
          Follow
        </a>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {feed.slice(0, 4).map((post, index) => (
          <a
            key={index}
            href={post.link || instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative aspect-square overflow-hidden rounded-lg group"
          >
            <img
              src={post.image}
              alt={`Instagram post ${index + 1}`}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity" />
          </a>
        ))}
      </div>
    </motion.div>
  )
}

