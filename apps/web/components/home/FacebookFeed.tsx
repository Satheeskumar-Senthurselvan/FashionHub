'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { api } from '@clothing-shop/utils'
import { Facebook, ExternalLink } from 'lucide-react'

export default function FacebookFeed() {
  const [feed, setFeed] = useState<any[]>([])
  const [facebookUrl, setFacebookUrl] = useState<string>('https://facebook.com')

  useEffect(() => {
    const loadData = async () => {
      await fetchFacebookUrl()
      await fetchFacebookFeed()
    }
    loadData()
  }, [])

  // Update feed links when Facebook URL changes
  useEffect(() => {
    if (feed.length > 0 && facebookUrl && facebookUrl !== 'https://facebook.com') {
      setFeed(prevFeed => prevFeed.map(post => ({ ...post, link: facebookUrl })))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facebookUrl])

  const fetchFacebookUrl = async () => {
    try {
      const response = await api.get('/content/site-settings')
      if (response.data?.data?.socialMedia?.facebook) {
        const url = response.data.data.socialMedia.facebook.trim()
        // Ensure URL is properly formatted
        let formattedUrl = url
        if (url && !url.startsWith('http')) {
          formattedUrl = `https://${url}`
        }
        setFacebookUrl(formattedUrl)
        // Update feed links if feed is already set
        if (feed.length > 0) {
          setFeed(prevFeed => prevFeed.map(post => ({ ...post, link: formattedUrl })))
        }
      }
    } catch (error: any) {
      // Silently handle errors, use default
      if (error.response?.status !== 404) {
        console.error('Error fetching Facebook URL:', error)
      }
    }
  }

  const fetchFacebookFeed = async () => {
    try {
      const response = await api.get('/content/facebook-feed')
      if (response.data?.data?.posts) {
        setFeed(response.data.data.posts)
        return
      }
    } catch (error: any) {
      // Silently handle 404s
      if (!error.silent && !error.isContent404 && error.response?.status !== 404) {
        console.error('Error fetching Facebook feed:', error)
      }
    }
    
    // In production, don't show dummy data - return empty array
    // Only show defaults in development for testing
    if (process.env.NODE_ENV === 'production') {
      setFeed([])
      return
    }
    
    // Development fallback only
    const defaultUrl = facebookUrl || 'https://facebook.com'
    setFeed([
      { image: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=300', link: defaultUrl },
      { image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=300', link: defaultUrl },
      { image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=300', link: defaultUrl },
      { image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300', link: defaultUrl },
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
          <Facebook className="w-6 h-6 mr-2 text-blue-600 dark:text-blue-400" />
          <h3 className="text-2xl font-bold">Follow Us on Facebook</h3>
        </div>
        <a
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg font-semibold transition-all text-sm shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
        >
          <ExternalLink size={16} />
          Follow
        </a>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {feed.slice(0, 4).map((post, index) => (
          <a
            key={index}
            href={post.link || facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative aspect-square overflow-hidden rounded-lg group"
          >
            <img
              src={post.image}
              alt={`Facebook post ${index + 1}`}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity" />
          </a>
        ))}
      </div>
    </motion.div>
  )
}

