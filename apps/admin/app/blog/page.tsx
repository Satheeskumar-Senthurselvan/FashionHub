'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Plus, Edit, Archive, RotateCcw, FileText, X, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { LoadingButton, LoadingSpinner, TableSkeleton } from '@clothing-shop/ui'
import ImageUpload from '@/components/ImageUpload'
import dynamic from 'next/dynamic'
import 'react-quill/dist/quill.snow.css'

// Dynamically import ReactQuill to avoid SSR issues
const ReactQuill = dynamic(() => import('react-quill'), { ssr: false })

export default function AdminBlogPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [posts, setPosts] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingPost, setEditingPost] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [includeArchived, setIncludeArchived] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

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
      const response = await api.get(`/blog?includeArchived=${includeArchived}`)
      setPosts(response.data.posts || [])
    } catch (error) {
      console.error('Error fetching posts:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated() && isAdmin()) {
      fetchPosts()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [includeArchived])

  const handleArchive = async (id: string, isArchived: boolean) => {
    if (!confirm(`Are you sure you want to ${isArchived ? 'unarchive' : 'archive'} this post?`)) {
      return
    }

    setActionLoading(id)
    try {
      const endpoint = isArchived ? `/blog/${id}/unarchive` : `/blog/${id}/archive`
      await api.post(endpoint)
      toast.success(`Post ${isArchived ? 'unarchived' : 'archived'} successfully`)
      fetchPosts()
    } catch (error: any) {
      toast.error(error.response?.data?.message || `Failed to ${isArchived ? 'unarchive' : 'archive'} post`)
    } finally {
      setActionLoading(null)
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
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIncludeArchived(!includeArchived)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all ${
              includeArchived
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <Filter size={18} />
            {includeArchived ? 'Show Active Posts' : 'Show Archived Posts'}
          </button>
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
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">{post.title}</h3>
                  {post.isArchived && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                      <Archive size={10} />
                      ARCHIVED
                    </span>
                  )}
                </div>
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
                  disabled={post.isArchived}
                  className={`p-2.5 rounded-lg transition-colors shadow-sm hover:shadow-md ${
                    post.isArchived
                      ? 'text-gray-400 cursor-not-allowed bg-gray-100 dark:bg-gray-800'
                      : 'text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20'
                  }`}
                  title={post.isArchived ? 'Cannot edit archived post. Unarchive it first.' : 'Edit'}
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => handleArchive(post._id, post.isArchived)}
                  disabled={actionLoading === post._id}
                  className={`p-2.5 rounded-lg transition-colors shadow-sm hover:shadow-md disabled:opacity-50 ${
                    post.isArchived
                      ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                      : 'text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20'
                  }`}
                  title={post.isArchived ? 'Unarchive' : 'Archive'}
                >
                  {actionLoading === post._id ? (
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : post.isArchived ? (
                    <RotateCcw size={18} />
                  ) : (
                    <Archive size={18} />
                  )}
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
  const isArchived = post?.isArchived === true
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    featuredImage: '',
    category: '',
    tags: '',
    status: 'draft',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [isEditorReady, setIsEditorReady] = useState(false)
  const [loadingPost, setLoadingPost] = useState(false)

  // Fetch full post data when editing
  useEffect(() => {
    const fetchFullPost = async () => {
      if (post?._id) {
        setLoadingPost(true)
        try {
          const response = await api.get(`/blog/${post._id}`)
          const fetchedPost = response.data
          
          if (fetchedPost?.isArchived === true) {
            toast.error('Cannot edit archived post. Please unarchive it first.')
            onClose()
            return
          }
          
          // Ensure content is properly formatted for React Quill
          let content = fetchedPost.content || ''
          
          // If content appears to be HTML-encoded, decode it
          // React Quill expects raw HTML, not encoded HTML
          if (content.includes('&lt;') || content.includes('&gt;') || content.includes('&amp;')) {
            const textarea = document.createElement('textarea')
            textarea.innerHTML = content
            content = textarea.value
          }
          
          setFormData({
            title: fetchedPost.title || '',
            slug: fetchedPost.slug || '',
            content: content,
            excerpt: fetchedPost.excerpt || '',
            featuredImage: fetchedPost.featuredImage || '',
            category: fetchedPost.category || '',
            tags: fetchedPost.tags?.join(', ') || '',
            status: fetchedPost.status || 'draft',
          })
          
          // Set editor ready after content is loaded
          setTimeout(() => setIsEditorReady(true), 200)
        } catch (error: any) {
          console.error('Error fetching post:', error)
          toast.error('Failed to load post data')
        } finally {
          setLoadingPost(false)
        }
      } else {
        // New post - reset form
        setFormData({
          title: '',
          slug: '',
          content: '',
          excerpt: '',
          featuredImage: '',
          category: '',
          tags: '',
          status: 'draft',
        })
        // Set editor ready for new post
        setTimeout(() => setIsEditorReady(true), 100)
      }
    }
    
    fetchFullPost()
  }, [post?._id, onClose])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Prevent submission if archived
    if (isArchived) {
      toast.error('Cannot update archived post. Please unarchive it first.')
      return
    }
    
    setIsLoading(true)

    try {
      const data = {
        ...formData,
        tags: formData.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700"
      >
        <div className="p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {post ? 'Edit Post' : 'Add New Post'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          
          {loadingPost && (
            <div className="mb-6 flex items-center justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          )}

          {isArchived && (
            <div className="mb-6 p-4 bg-orange-50 dark:bg-orange-900/20 border-2 border-orange-200 dark:border-orange-800 rounded-xl">
              <div className="flex items-start gap-3">
                <Archive className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-orange-900 dark:text-orange-300 mb-1">Archived Post</p>
                  <p className="text-sm text-orange-700 dark:text-orange-400">
                    This post is archived and cannot be edited. Please unarchive it first to make changes.
                  </p>
                </div>
              </div>
            </div>
          )}
          
          {!loadingPost && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Post Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                  placeholder="Enter post title"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Slug *
                </label>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                  placeholder="post-slug"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Excerpt
              </label>
              <textarea
                value={formData.excerpt}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all resize-none"
                rows={2}
                placeholder="Brief post summary"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Content *
              </label>
              <div className="mb-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-xs text-blue-800 dark:text-blue-300 mb-1">
                  <strong>Rich Text Editor:</strong> Format your content like a word document. Use the toolbar above to style your text.
                </p>
              </div>
              <div className="rich-text-editor-wrapper">
                {isEditorReady && (
                  <ReactQuill
                    key={post?._id || 'new'}
                    theme="snow"
                    value={formData.content || ''}
                    onChange={(value) => setFormData({ ...formData, content: value })}
                    modules={{
                      toolbar: [
                        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
                        ['bold', 'italic', 'underline', 'strike'],
                        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                        [{ 'script': 'sub'}, { 'script': 'super' }],
                        [{ 'indent': '-1'}, { 'indent': '+1' }],
                        [{ 'color': [] }, { 'background': [] }],
                        [{ 'align': [] }],
                        ['link', 'image'],
                        ['clean']
                      ],
                    }}
                    formats={[
                      'header', 'bold', 'italic', 'underline', 'strike',
                      'list', 'bullet', 'script', 'indent',
                      'color', 'background', 'align',
                      'link', 'image'
                    ]}
                    placeholder="Write your blog post content here..."
                    className="bg-white dark:bg-gray-900"
                  />
                )}
              </div>
              <style jsx global>{`
                .rich-text-editor-wrapper .ql-container {
                  border-bottom-left-radius: 0.75rem;
                  border-bottom-right-radius: 0.75rem;
                  border: 2px solid rgb(229 231 235);
                  min-height: 300px;
                  font-size: 1rem;
                }
                .dark .rich-text-editor-wrapper .ql-container {
                  border-color: rgb(55 65 81);
                  background-color: rgb(17 24 39);
                  color: rgb(243 244 246);
                }
                .rich-text-editor-wrapper .ql-toolbar {
                  border-top-left-radius: 0.75rem;
                  border-top-right-radius: 0.75rem;
                  border: 2px solid rgb(229 231 235);
                  border-bottom: none;
                  background-color: rgb(249 250 251);
                }
                .dark .rich-text-editor-wrapper .ql-toolbar {
                  border-color: rgb(55 65 81);
                  background-color: rgb(31 41 55);
                }
                .rich-text-editor-wrapper .ql-toolbar .ql-stroke {
                  stroke: rgb(107 114 128);
                }
                .dark .rich-text-editor-wrapper .ql-toolbar .ql-stroke {
                  stroke: rgb(156 163 175);
                }
                .rich-text-editor-wrapper .ql-toolbar .ql-fill {
                  fill: rgb(107 114 128);
                }
                .dark .rich-text-editor-wrapper .ql-toolbar .ql-fill {
                  fill: rgb(156 163 175);
                }
                .rich-text-editor-wrapper .ql-toolbar button:hover,
                .rich-text-editor-wrapper .ql-toolbar button.ql-active {
                  color: rgb(99 102 241);
                }
                .dark .rich-text-editor-wrapper .ql-toolbar button:hover,
                .dark .rich-text-editor-wrapper .ql-toolbar button.ql-active {
                  color: rgb(129 140 248);
                }
                .rich-text-editor-wrapper .ql-editor {
                  min-height: 300px;
                  color: rgb(17 24 39);
                }
                .dark .rich-text-editor-wrapper .ql-editor {
                  color: rgb(243 244 246);
                }
                .rich-text-editor-wrapper .ql-editor.ql-blank::before {
                  color: rgb(156 163 175);
                  font-style: normal;
                }
                .dark .rich-text-editor-wrapper .ql-editor.ql-blank::before {
                  color: rgb(107 114 128);
                }
              `}</style>
            </div>
            
            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Featured Image
                </label>
                <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4">
                  <ImageUpload
                    images={formData.featuredImage ? [{ url: formData.featuredImage, alt: formData.title || '' }] : []}
                    onChange={(images) => setFormData({ ...formData, featuredImage: images[0]?.url || '' })}
                    multiple={false}
                    folder="blog"
                    maxImages={1}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Category
                </label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                  placeholder="Category name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all cursor-pointer"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-500/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
                placeholder="tag1, tag2, tag3"
              />
            </div>
            
            <div className="flex gap-4 justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all shadow-md hover:shadow-lg"
              >
                Cancel
              </button>
              <LoadingButton
                type="submit"
                isLoading={isLoading}
                disabled={isArchived}
                className={`px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 ${
                  isArchived ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                Save Post
              </LoadingButton>
            </div>
          </form>
          )}
        </div>
      </motion.div>
    </div>
  )
}

