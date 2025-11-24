// Shared TypeScript types and interfaces

export interface User {
  _id: string
  name: string
  email: string
  role: 'customer' | 'staff' | 'admin' | 'super_admin'
  phone?: string
  address?: {
    street?: string
    city?: string
    state?: string
    zipCode?: string
    country?: string
  }
  wishlist?: string[]
  createdAt: Date
}

export interface ProductImage {
  url: string
  alt?: string
  public_id?: string
}

export interface ProductVariant {
  size?: string
  color?: string
  stock?: number
  sku?: string
}

export interface ProductDiscount {
  percentage: number
  isActive: boolean
  startDate?: Date
  endDate?: Date
}

export interface Product {
  _id: string
  name: string
  slug: string
  description: string
  shortDescription?: string
  price: number
  compareAtPrice?: number
  category: string | Category
  images: ProductImage[] | string[]
  variants?: ProductVariant[]
  tags?: string[]
  featured?: boolean
  bestSeller?: boolean
  newArrival?: boolean
  status?: 'active' | 'inactive' | 'draft'
  discount?: ProductDiscount
  isArchived?: boolean
  archivedAt?: Date | null
  archivedBy?: string | null
  createdAt: Date | string
  updatedAt: Date | string
}

export interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  featured?: boolean
  order?: number
  createdAt: Date
}

export interface Order {
  _id: string
  orderNumber: string
  user: string | User
  items: {
    product: string | Product
    quantity: number
    price: number
    size?: string
    color?: string
  }[]
  subtotal: number
  shipping: number
  tax: number
  total: number
  shippingAddress: {
    name: string
    street: string
    city: string
    state: string
    zipCode: string
    country: string
    phone?: string
  }
  paymentMethod: string
  paymentStatus: 'pending' | 'paid' | 'failed'
  orderStatus: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  createdAt: Date
  updatedAt: Date
}

export interface Review {
  _id: string
  product: string | Product
  user: string | User
  rating: number
  comment: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: Date
}

export interface Blog {
  _id: string
  title: string
  slug: string
  content: string
  excerpt?: string
  featuredImage?: string
  category?: string
  tags?: string[]
  author?: {
    name: string
    email: string
  }
  status: 'draft' | 'published'
  publishedAt?: Date
  createdAt: Date
  updatedAt: Date
}

