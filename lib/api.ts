import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// Handle errors gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't log 404s for content endpoints (they're optional)
    if (error.response?.status === 404 && error.config?.url?.includes('/content/')) {
      // Suppress console errors for content 404s
      const silentError = { ...error, isContent404: true, silent: true }
      return Promise.reject(silentError)
    }
    return Promise.reject(error)
  }
)

export default api

