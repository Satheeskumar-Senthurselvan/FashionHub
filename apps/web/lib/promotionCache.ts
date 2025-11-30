// Simple in-memory cache for promotions to prevent duplicate API calls
const cache: Map<string, { data: any; timestamp: number }> = new Map()
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes
const pendingRequests: Map<string, Promise<any>> = new Map()

export async function getCachedPromotions(
  url: string,
  fetchFn: () => Promise<any>
): Promise<any> {
  const now = Date.now()
  const cached = cache.get(url)

  // Return cached data if still valid
  if (cached && (now - cached.timestamp < CACHE_DURATION)) {
    return cached.data
  }

  // If there's already a pending request for this URL, return that promise
  if (pendingRequests.has(url)) {
    return pendingRequests.get(url)!
  }

  // Create new request
  const requestPromise = fetchFn()
    .then((data) => {
      // Cache the result
      cache.set(url, { data, timestamp: now })
      // Remove from pending requests
      pendingRequests.delete(url)
      return data
    })
    .catch((error) => {
      // Remove from pending requests on error
      pendingRequests.delete(url)
      throw error
    })

  // Store pending request
  pendingRequests.set(url, requestPromise)

  return requestPromise
}

// Clear cache (useful for testing or manual refresh)
export function clearPromotionCache() {
  cache.clear()
  pendingRequests.clear()
}

