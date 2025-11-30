/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@clothing-shop/ui', '@clothing-shop/utils', '@clothing-shop/types'],
  images: {
    domains: [
      ...(process.env.NODE_ENV === 'development' ? ['localhost'] : []),
      'res.cloudinary.com', 
      'images.unsplash.com'
    ],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api',
  },
}

module.exports = nextConfig
