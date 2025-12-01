/**
 * SEO Utility Functions
 * Provides helper functions for generating SEO metadata and structured data
 */

export interface SEOConfig {
  title?: string
  description?: string
  keywords?: string[]
  image?: string
  url?: string
  type?: 'website' | 'article' | 'product'
  publishedTime?: string
  modifiedTime?: string
  author?: string
  category?: string
  price?: number
  currency?: string
  availability?: 'in stock' | 'out of stock' | 'preorder'
  brand?: string
  rating?: {
    value: number
    count: number
  }
}

const siteConfig = {
  name: 'The North Weave',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://thenorthweave.com',
  description: 'Premium fashion and style. Discover the latest trends in clothing, accessories, and style essentials.',
  defaultImage: '/images/og-image.jpg',
  twitterHandle: '@thenorthweave',
  locale: 'en_US',
}

/**
 * Generate page title with site name
 */
export function generateTitle(title?: string): string {
  if (!title) return siteConfig.name
  return `${title} | ${siteConfig.name}`
}

/**
 * Generate meta description
 */
export function generateDescription(description?: string): string {
  return description || siteConfig.description
}

/**
 * Generate canonical URL
 */
export function generateCanonical(path: string): string {
  const baseUrl = siteConfig.url.replace(/\/$/, '')
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return `${baseUrl}${cleanPath}`
}

/**
 * Generate Open Graph metadata
 */
export function generateOpenGraph(config: SEOConfig) {
  const title = generateTitle(config.title)
  const description = generateDescription(config.description)
  const image = config.image || `${siteConfig.url}${siteConfig.defaultImage}`
  const url = config.url || siteConfig.url

  return {
    title,
    description,
    url,
    siteName: siteConfig.name,
    images: [
      {
        url: image,
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
    locale: siteConfig.locale,
    type: config.type || 'website',
  }
}

/**
 * Generate Twitter Card metadata
 */
export function generateTwitterCard(config: SEOConfig) {
  const title = generateTitle(config.title)
  const description = generateDescription(config.description)
  const image = config.image || `${siteConfig.url}${siteConfig.defaultImage}`

  return {
    card: 'summary_large_image',
    title,
    description,
    images: [image],
    creator: siteConfig.twitterHandle,
  }
}

/**
 * Generate Product structured data (JSON-LD)
 */
export function generateProductSchema(product: {
  name: string
  description: string
  image: string | string[]
  price: number
  currency?: string
  availability?: string
  brand?: string
  sku?: string
  rating?: { value: number; count: number }
  reviews?: Array<{ author: string; rating: number; text: string; date: string }>
}) {
  const images = Array.isArray(product.image) ? product.image : [product.image]
  const currency = product.currency || 'USD'
  const availability = product.availability || 'https://schema.org/InStock'

  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: images,
    brand: {
      '@type': 'Brand',
      name: product.brand || siteConfig.name,
    },
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: currency,
      availability: availability,
      url: product.sku ? `${siteConfig.url}/products/${product.sku}` : siteConfig.url,
    },
  }

  if (product.sku) {
    schema.sku = product.sku
  }

  if (product.rating) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: product.rating.value,
      reviewCount: product.rating.count,
    }
  }

  if (product.reviews && product.reviews.length > 0) {
    schema.review = product.reviews.map((review) => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: review.author,
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: review.rating,
      },
      reviewBody: review.text,
      datePublished: review.date,
    }))
  }

  return schema
}

/**
 * Generate Organization structured data (JSON-LD)
 */
export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/images/logo.png`,
    description: siteConfig.description,
    sameAs: [
      // Add your social media links here
      // 'https://www.facebook.com/thenorthweave',
      // 'https://www.instagram.com/thenorthweave',
      // 'https://twitter.com/thenorthweave',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Service',
      // Add your contact information
    },
  }
}

/**
 * Generate BreadcrumbList structured data (JSON-LD)
 */
export function generateBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

/**
 * Generate Article structured data (JSON-LD)
 */
export function generateArticleSchema(article: {
  title: string
  description: string
  image: string
  publishedTime: string
  modifiedTime?: string
  author: string
  category?: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    image: article.image,
    datePublished: article.publishedTime,
    dateModified: article.modifiedTime || article.publishedTime,
    author: {
      '@type': 'Person',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      logo: {
        '@type': 'ImageObject',
        url: `${siteConfig.url}/images/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': article.image,
    },
    articleSection: article.category,
  }
}

/**
 * Generate FAQ structured data (JSON-LD)
 */
export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

/**
 * Generate WebSite structured data with search action
 */
export function generateWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: siteConfig.url,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteConfig.url}/products?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

/**
 * Generate CollectionPage structured data for category pages
 */
export function generateCollectionPageSchema(category: {
  name: string
  description: string
  url: string
  products: Array<{ name: string; url: string; image: string; price: number }>
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.name,
    description: category.description,
    url: category.url,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: category.products.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Product',
          name: product.name,
          url: product.url,
          image: product.image,
          offers: {
            '@type': 'Offer',
            price: product.price,
            priceCurrency: 'USD',
          },
        },
      })),
    },
  }
}

