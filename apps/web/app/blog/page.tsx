'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { api } from '@clothing-shop/utils'
import { LoadingSpinner } from '@clothing-shop/ui'

export default function BlogPage() {
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await api.get('/blog')
      setPosts(response.data.posts || [])
    } catch (error) {
      console.error('Error fetching blog posts:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingSpinner fullScreen={false} text="Loading blog posts..." />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Blog</h1>
      <div className="grid md:grid-cols-3 gap-8">
        {posts.map((post, index) => (
          <motion.article
            key={post._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow"
          >
            {post.featuredImage && (
              <Link href={`/blog/${post.slug || post._id}`}>
                <div className="relative h-48">
                  <Image
                    src={post.featuredImage}
                    alt={post.title}
                    fill
                    className="object-cover"
                  />
                </div>
              </Link>
            )}
            <div className="p-6">
              <Link href={`/blog/${post.slug || post._id}`}>
                <h2 className="text-xl font-bold mb-2 hover:text-primary-600 transition-colors">
                  {post.title}
                </h2>
              </Link>
              <p className="text-sm text-gray-500 mb-4">
                {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
              </p>
              <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                {post.excerpt || post.content?.substring(0, 150)}
              </p>
              <Link
                href={`/blog/${post.slug || post._id}`}
                className="text-primary-600 hover:underline"
              >
                Read more →
              </Link>
            </div>
          </motion.article>
        ))}
      </div>
      {posts.length === 0 && (
        <p className="text-center text-gray-500 py-12">No blog posts available</p>
      )}
    </div>
  )
}

