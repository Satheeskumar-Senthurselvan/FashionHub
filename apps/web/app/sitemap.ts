import { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thenorthweave.com'

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ]

  // Dynamic pages - Products
  let productPages: MetadataRoute.Sitemap = []
  try {
    // Skip API calls during build if API is not available (for production builds)
    if (process.env.NEXT_PUBLIC_API_URL && !process.env.NEXT_PUBLIC_API_URL.includes('localhost')) {
      const { api } = await import('@clothing-shop/utils')
      const productsResponse = await api.get('/products?limit=1000', { timeout: 5000 }).catch(() => null)
      if (productsResponse?.data) {
        const products = productsResponse.data?.products || []
        productPages = products.map((product: any) => ({
          url: `${baseUrl}/products/${product.slug || product._id}`,
          lastModified: product.updatedAt ? new Date(product.updatedAt) : new Date(),
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        }))
      }
    }
  } catch (error) {
    // Silently fail during build - sitemap will be generated with static pages only
    console.warn('Skipping product pages in sitemap (API unavailable during build)')
  }

  // Dynamic pages - Blog posts
  let blogPages: MetadataRoute.Sitemap = []
  try {
    // Skip API calls during build if API is not available
    if (process.env.NEXT_PUBLIC_API_URL && !process.env.NEXT_PUBLIC_API_URL.includes('localhost')) {
      const { api } = await import('@clothing-shop/utils')
      const blogResponse = await api.get('/blog?limit=1000', { timeout: 5000 }).catch(() => null)
      if (blogResponse?.data) {
        const blogs = blogResponse.data?.posts || blogResponse.data || []
        blogPages = blogs.map((blog: any) => ({
          url: `${baseUrl}/blog/${blog.slug || blog._id}`,
          lastModified: blog.updatedAt ? new Date(blog.updatedAt) : new Date(),
          changeFrequency: 'monthly' as const,
          priority: 0.6,
        }))
      }
    }
  } catch (error) {
    // Silently fail during build - sitemap will be generated with static pages only
    console.warn('Skipping blog pages in sitemap (API unavailable during build)')
  }

  return [...staticPages, ...productPages, ...blogPages]
}

