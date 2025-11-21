'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { api } from '@clothing-shop/utils'
import { LoadingSpinner } from '@clothing-shop/ui'
import { ArrowLeft, Calendar } from 'lucide-react'

export default function BlogPostPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string
  const [post, setPost] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (slug) {
      fetchPost()
    }
  }, [slug])

  const fetchPost = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.get(`/blog/slug/${slug}`)
      setPost(response.data)
    } catch (error: any) {
      console.error('Error fetching post:', error)
      setError('Post not found')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingSpinner fullScreen={false} text="Loading post..." />
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Post Not Found</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          The blog post you're looking for doesn't exist.
        </p>
        <Link href="/blog" className="btn-primary inline-block">
          Back to Blog
        </Link>
      </div>
    )
  }

  return (
    <article className="container mx-auto px-4 py-8 max-w-4xl">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6"
      >
        <ArrowLeft size={20} />
        Back to Blog
      </Link>

      {post.featuredImage && (
        <div className="relative h-96 mb-8 rounded-lg overflow-hidden">
          <Image
            src={post.featuredImage}
            alt={post.title}
            fill
            className="object-cover"
          />
        </div>
      )}

      <header className="mb-8">
        <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
        <div className="flex items-center gap-4 text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <Calendar size={18} />
            <span>{new Date(post.publishedAt || post.createdAt).toLocaleDateString()}</span>
          </div>
          {post.author && <span>By {post.author.name}</span>}
          {post.category && (
            <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900 rounded-full text-sm">
              {post.category}
            </span>
          )}
        </div>
      </header>

      <div
        className="prose dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </article>
  )
}

