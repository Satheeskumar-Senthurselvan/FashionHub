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
      // This would need a newsletter subscribers endpoint
      // For now, using mock data
      setSubscribers([
        { email: 'subscriber1@example.com', subscribedAt: new Date() },
        { email: 'subscriber2@example.com', subscribedAt: new Date() },
      ])
    } catch (error) {
      console.error('Error fetching subscribers:', error)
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
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Newsletter Management</h1>
        <button
          onClick={() => setShowCompose(true)}
          className="btn-primary flex items-center gap-2"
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
        />
      )}

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Subscribers ({subscribers.length})</h2>
        <div className="space-y-2">
          {subscribers.map((sub, index) => (
            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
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

function NewsletterCompose({ onClose, onSend, subscriberCount }: any) {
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
            <button type="button" onClick={onClose} className="btn-secondary">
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

