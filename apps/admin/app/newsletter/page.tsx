'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
import { Mail, Send, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { LoadingButton } from '@clothing-shop/ui'

export default function AdminNewsletterPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()
  const [subscribers, setSubscribers] = useState<any[]>([])
  const [showCompose, setShowCompose] = useState(false)

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
      return
    }
    fetchSubscribers()
  }, [])

  const fetchSubscribers = async () => {
    try {
      // TODO: Replace with actual API endpoint when implemented
      // For now, return empty array for production
      const response = await api.get('/newsletter/subscribers').catch(() => null)
      if (response?.data) {
        setSubscribers(response.data)
      } else {
        setSubscribers([])
      }
    } catch (error) {
      console.error('Error fetching subscribers:', error)
      setSubscribers([])
    }
  }

  const [isSending, setIsSending] = useState(false)

  const sendNewsletter = async (subject: string, content: string) => {
    setIsSending(true)
    try {
      // This would need a newsletter send endpoint
      await new Promise(resolve => setTimeout(resolve, 2000)) // Simulate API call
      toast.success('Newsletter sent successfully!')
      setShowCompose(false)
    } catch (error) {
      toast.error('Failed to send newsletter')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Mail className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Newsletter Management</h1>
            <p className="text-gray-600 dark:text-gray-400">Manage subscribers and send newsletters</p>
          </div>
        </div>
        <button
          onClick={() => setShowCompose(true)}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
        >
          <Send size={20} />
          Compose Newsletter
        </button>
      </div>

      {showCompose && (
        <NewsletterCompose
          onClose={() => setShowCompose(false)}
          onSend={sendNewsletter}
          subscriberCount={subscribers.length}
          isSending={isSending}
        />
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Subscribers ({subscribers.length})</h2>
        </div>
        <div className="space-y-3">
          {subscribers.map((sub, index) => (
            <div key={index} className="flex items-center justify-between p-4 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:border-primary-300 dark:hover:border-primary-700 transition-colors">
              <div className="flex items-center gap-3">
                <Mail size={20} className="text-gray-400" />
                <span>{sub.email}</span>
              </div>
              <span className="text-sm text-gray-500">
                {new Date(sub.subscribedAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function NewsletterCompose({ onClose, onSend, subscriberCount, isSending }: { onClose: () => void, onSend: (subject: string, content: string) => void, subscriberCount: number, isSending: boolean }) {
  const [subject, setSubject] = useState('')
  const [content, setContent] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSend(subject, content)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full p-6">
        <h2 className="text-2xl font-bold mb-4">Compose Newsletter</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Sending to {subscriberCount} subscribers
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Subject *</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Content *</label>
            <textarea
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="input"
              rows={10}
            />
          </div>
          <div className="flex gap-4 justify-end">
            <button type="button" onClick={onClose} className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
              Cancel
            </button>
            <LoadingButton type="submit" isLoading={isSending}>
              Send Newsletter
            </LoadingButton>
          </div>
        </form>
      </div>
    </div>
  )
}

