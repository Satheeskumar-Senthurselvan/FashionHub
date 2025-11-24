'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { getPublicSettings, clearSettingsCache } from '@/lib/settings'

interface SettingsContextType {
  settings: any
  loading: boolean
  refresh: () => Promise<void>
}

const SettingsContext = createContext<SettingsContextType>({
  settings: {},
  loading: true,
  refresh: async () => {},
})

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<any>({})
  const [loading, setLoading] = useState(true)

  const fetchSettings = async () => {
    try {
      const publicSettings = await getPublicSettings()
      setSettings(publicSettings)
    } catch (error) {
      console.error('Error fetching settings:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  const refresh = async () => {
    clearSettingsCache()
    await fetchSettings()
  }

  return (
    <SettingsContext.Provider value={{ settings, loading, refresh }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  return useContext(SettingsContext)
}

