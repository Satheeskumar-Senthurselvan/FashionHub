'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { api } from '@clothing-shop/utils'
import { Instagram } from 'lucide-react'

export default function InstagramFeed() {
  const [feed, setFeed] = useState<any[]>([])

  useEffect(() => {
    fetchInstagramFeed()
  }, [])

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
    // Default feed
    setFeed([
      { image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300', link: '#' },
      { image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=300', link: '#' },
      { image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=300', link: '#' },
      { image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=300', link: '#' },
    ])
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
    >
      <div className="flex items-center mb-4">
        <Instagram className="w-6 h-6 mr-2" />
        <h3 className="text-2xl font-bold">Follow Us on Instagram</h3>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {feed.slice(0, 4).map((post, index) => (
          <a
            key={index}
            href={post.link || 'https://instagram.com'}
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

