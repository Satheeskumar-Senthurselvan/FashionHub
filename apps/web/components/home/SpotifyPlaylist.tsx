'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { api } from '@clothing-shop/utils'

export default function SpotifyPlaylist() {
  const [playlistUrl, setPlaylistUrl] = useState<string | null>(null)

  useEffect(() => {
    fetchPlaylistConfig()
  }, [])

  const fetchPlaylistConfig = async () => {
    try {
      const response = await api.get('/content/spotify-playlist')
      if (response.data?.data?.url) {
        setPlaylistUrl(response.data.data.url)
        return
      }
    } catch (error: any) {
      // Silently handle 404s
      if (!error.silent && !error.isContent404 && error.response?.status !== 404) {
        console.error('Error fetching Spotify playlist:', error)
      }
    }
    // Default playlist
    setPlaylistUrl('https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M')
  }

  if (!playlistUrl) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
    >
      <h3 className="text-2xl font-bold mb-4">Shop Music</h3>
      <div className="aspect-video">
        <iframe
          src={playlistUrl}
          width="100%"
          height="352"
          frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          className="w-full h-full rounded-lg"
        />
      </div>
    </motion.div>
  )
}

