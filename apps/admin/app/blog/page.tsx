'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Plus, Edit, Trash2, FileText } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { LoadingButton, LoadingSpinner, TableSkeleton } from '@clothing-shop/ui'
import ImageUpload from '@/components/ImageUpload'

export default function AdminBlogPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [posts, setPosts] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingPost, setEditingPost] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    setLoading(true)
    try {
      const response = await api.get('/blog')
      setPosts(response.data.posts || [])
    } catch (error) {
      console.error('Error fetching posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return
    
    try {
      await api.delete(`/blog/${id}`)
      toast.success('Post deleted')
      fetchPosts()
    } catch (error) {
      toast.error('Failed to delete post')
    }
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between animate-pulse">
          <div className="bg-gray-200 dark:bg-gray-700 h-9 rounded w-48" />
          <div className="bg-gray-200 dark:bg-gray-700 h-10 rounded w-32" />
        </div>
        <TableSkeleton rows={6} columns={5} />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <FileText className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Blog Management</h1>
            <p className="text-gray-600 dark:text-gray-400">Create and manage blog posts</p>
          </div>
        </div>
        <button
          onClick={() => {
            setEditingPost(null)
            setShowForm(true)
          }}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
        >
          <Plus size={20} />
          Add Post
        </button>
      </div>

      {showForm && (
        <BlogPostForm
          post={editingPost}
          onClose={() => {
            setShowForm(false)
            setEditingPost(null)
          }}
          onSuccess={() => {
            setShowForm(false)
            setEditingPost(null)
            fetchPosts()
          }}
        />
      )}

      <div className="space-y-4">
        {posts.map((post, index) => (
          <motion.div
            key={post._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{post.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-2">{post.excerpt || post.content?.substring(0, 150)}</p>
                <div className="flex gap-4 text-sm text-gray-500">
                  <span>Status: {post.status}</span>
                  <span>Views: {post.views || 0}</span>
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingPost(post)
                    setShowForm(true)
                  }}
                  className="p-2.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors shadow-sm hover:shadow-md"
                  title="Edit"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => handleDelete(post._id)}
                  className="p-2.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors shadow-sm hover:shadow-md"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function BlogPostForm({ post, onClose, onSuccess }: any) {
  const [formData, setFormData] = useState({
    title: post?.title || '',
    slug: post?.slug || '',
    content: post?.content || '',
    excerpt: post?.excerpt || '',
    featuredImage: post?.featuredImage || '',
    category: post?.category || '',
    tags: post?.tags?.join(', ') || '',
    status: post?.status || 'draft',
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const data = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        publishedAt: formData.status === 'published' ? new Date() : undefined,
      }

      if (post?._id) {
        await api.put(`/blog/${post._id}`, data)
        toast.success('Post updated')
      } else {
        await api.post('/blog', data)
        toast.success('Post created')
      }
      onSuccess()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save post')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-2xl font-bold mb-4">{post ? 'Edit Post' : 'Add New Post'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title *</label>
              <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Slug *</label>
              <input type="text" required value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} className="input" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Excerpt</label>
            <textarea value={formData.excerpt} onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })} className="input" rows={2} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Content *</label>
            <textarea required value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} className="input" rows={10} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Featured Image</label>
              <ImageUpload
                images={formData.featuredImage ? [{ url: formData.featuredImage, alt: '' }] : []}
                onChange={(images) => setFormData({ ...formData, featuredImage: images[0]?.url || '' })}
                multiple={false}
                folder="blog"
                maxImages={1}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <input type="text" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Status</label>
              <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="input">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
            <input type="text" value={formData.tags} onChange={(e) => setFormData({ ...formData, tags: e.target.value })} className="input" />
          </div>
          <div className="flex gap-4 justify-end">
            <button type="button" onClick={onClose} className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">Cancel</button>
            <LoadingButton type="submit" isLoading={isLoading}>Save</LoadingButton>
          </div>
        </form>
      </div>
    </div>
  )
}

