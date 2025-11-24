import { api } from '@clothing-shop/utils'

let cachedSettings: any = null
let settingsPromise: Promise<any> | null = null

export async function getPublicSettings() {
  // Return cached settings if available
  if (cachedSettings) {
    return cachedSettings
  }

  // If a request is already in progress, return that promise
  if (settingsPromise) {
    return settingsPromise
  }

  // Fetch settings from API
  settingsPromise = api
    .get('/settings/public')
    .then((response) => {
      cachedSettings = response.data.settings || {}
      return cachedSettings
    })
    .catch((error) => {
      console.error('Error fetching public settings:', error)
      // Return default settings on error
      return {
        gaTrackingId: process.env.NEXT_PUBLIC_GA_TRACKING_ID || '',
        siteName: 'FASHIONHUB',
        siteDescription: 'Your One-Stop Shop for Modern Fashion',
      }
    })
    .finally(() => {
      settingsPromise = null
    })

  return settingsPromise
}

export function clearSettingsCache() {
  cachedSettings = null
  settingsPromise = null
}

// Get specific setting
export async function getSetting(key: string, defaultValue: any = '') {
  const settings = await getPublicSettings()
  return settings[key] || defaultValue
}

