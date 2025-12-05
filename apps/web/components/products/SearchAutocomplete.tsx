'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { api, formatCurrency } from '@clothing-shop/utils'

interface SearchAutocompleteProps {
  onClose?: () => void
}

export default function SearchAutocomplete({ onClose }: SearchAutocompleteProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const router = useRouter()
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (query.length >= 2) {
      searchProducts(query)
    } else {
      setResults([])
      setShowResults(false)
    }
  }, [query])

  const searchProducts = async (searchQuery: string) => {
    setLoading(true)
    setShowResults(true)
    try {
      const response = await api.get(`/products?search=${encodeURIComponent(searchQuery)}&limit=5`)
      setResults(response.data.products || [])
    } catch (error) {
      console.error('Error searching products:', error)
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = (product: any) => {
    setQuery('')
    setShowResults(false)
    router.push(`/products/${product.slug || product._id}`)
    if (onClose) onClose()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/products?search=${encodeURIComponent(query)}`)
      setShowResults(false)
      if (onClose) onClose()
    }
  }

  return (
    <div ref={searchRef} className="relative w-full max-w-2xl">
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products..."
          className="w-full pl-10 pr-8 py-1.5 text-sm border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-transparent transition-all"
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setShowResults(false)
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X size={16} />
          </button>
        )}
      </form>

      <AnimatePresence>
        {showResults && (query.length >= 2) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-96 overflow-y-auto z-50"
          >
            {loading ? (
              <div className="p-4 text-center text-gray-500">Searching...</div>
            ) : results.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No products found for &quot;{query}&quot;
              </div>
            ) : (
              <>
                <div className="p-2">
                  {results.map((product) => (
                    <button
                      key={product._id}
                      onClick={() => handleSelect(product)}
                      className="w-full flex items-center gap-3 p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-left"
                    >
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200 dark:bg-gray-700">
                        <Image
                          src={product.images?.[0]?.url || '/placeholder.jpg'}
                          alt={product.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 dark:text-white truncate">
                          {product.name}
                        </p>
                        <p className="text-sm text-primary-600 dark:text-primary-400 font-bold">
                          {formatCurrency(product.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 p-2">
                  <button
                    onClick={handleSubmit}
                    className="w-full text-center text-primary-600 hover:text-primary-700 dark:text-primary-400 font-semibold py-2"
                  >
                    View all results for &quot;{query}&quot;
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

