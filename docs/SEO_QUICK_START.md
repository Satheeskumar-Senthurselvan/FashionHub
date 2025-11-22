# SEO Quick Start Guide

## 🚀 Quick Implementation Checklist

### 1. Environment Setup

Add to `apps/web/.env.local`:
```env
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

### 2. Files Already Created ✅

- ✅ `apps/web/lib/seo.ts` - SEO utility functions
- ✅ `apps/web/components/seo/StructuredData.tsx` - Structured data component
- ✅ `apps/web/app/sitemap.ts` - Auto-generated sitemap
- ✅ `apps/web/app/robots.ts` - Robots.txt
- ✅ `apps/web/app/layout.tsx` - Root SEO metadata

### 3. Adding SEO to a Page

#### For Server Components (Recommended):

```typescript
import { Metadata } from 'next'
import { generateTitle, generateDescription, generateCanonical } from '@/lib/seo'

export const metadata: Metadata = {
  title: generateTitle('Page Title'),
  description: generateDescription('Page description here'),
  openGraph: {
    title: generateTitle('Page Title'),
    description: generateDescription('Page description here'),
    url: generateCanonical('/page-url'),
    type: 'website',
  },
  alternates: {
    canonical: generateCanonical('/page-url'),
  },
}
```

#### For Client Components:

Create a `layout.tsx` file in the same directory:

```typescript
// app/products/layout.tsx
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Products',
  description: 'Browse our products...',
}
```

### 4. Adding Structured Data

```tsx
import StructuredData from '@/components/seo/StructuredData'
import { generateProductSchema } from '@/lib/seo'

// In your component:
<StructuredData data={generateProductSchema({
  name: 'Product Name',
  description: 'Product description',
  image: '/product.jpg',
  price: 99.99,
  currency: 'USD',
  availability: 'in stock',
})} />
```

### 5. Testing

1. **Check Sitemap:** `https://yourdomain.com/sitemap.xml`
2. **Check Robots:** `https://yourdomain.com/robots.txt`
3. **Validate Structured Data:** https://validator.schema.org/
4. **Test Rich Results:** https://search.google.com/test/rich-results

### 6. Submit to Google

1. Go to [Google Search Console](https://search.google.com/search-console)
2. Add your property
3. Submit sitemap: `https://yourdomain.com/sitemap.xml`

---

## 📝 Common Use Cases

### Product Page
```tsx
import StructuredData from '@/components/seo/StructuredData'
import { generateProductSchema, generateBreadcrumbSchema } from '@/lib/seo'

<StructuredData data={[
  generateProductSchema({ /* product data */ }),
  generateBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Products', url: '/products' },
    { name: product.name, url: `/products/${product.slug}` },
  ]),
]} />
```

### Blog Post
```tsx
import { generateArticleSchema } from '@/lib/seo'

<StructuredData data={generateArticleSchema({
  title: post.title,
  description: post.excerpt,
  image: post.featuredImage,
  publishedTime: post.createdAt,
  author: post.author.name,
})} />
```

### FAQ Page
```tsx
import { generateFAQSchema } from '@/lib/seo'

<StructuredData data={generateFAQSchema([
  { question: 'Question 1?', answer: 'Answer 1' },
  { question: 'Question 2?', answer: 'Answer 2' },
])} />
```

---

## 🔍 Key Points

1. **Always use unique titles and descriptions** for each page
2. **Add structured data** for rich snippets
3. **Use semantic HTML** (article, section, etc.)
4. **Add alt text** to all images
5. **Keep URLs clean** and descriptive
6. **Monitor** in Google Search Console

---

For detailed information, see [SEO_IMPLEMENTATION_GUIDE.md](./SEO_IMPLEMENTATION_GUIDE.md)

