import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second default timeout for all requests
})

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    
    // Always set Authorization header if token exists
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // For FormData, remove Content-Type to let browser set it with boundary
    // But preserve Authorization header
    if (config.data instanceof FormData) {
      // Store Authorization before deleting Content-Type
      const authHeader = config.headers.Authorization
      delete config.headers['Content-Type']
      // Restore Authorization header
      if (authHeader) {
        config.headers.Authorization = authHeader
      }
    }
    
    // Debug logging (remove in production)
    if (process.env.NODE_ENV === 'development') {
      console.log('API Request:', {
        url: config.url,
        method: config.method,
        hasAuth: !!config.headers.Authorization,
        isFormData: config.data instanceof FormData
      })
    }
  }
  return config
}, (error) => {
  return Promise.reject(error)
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

