/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@clothing-shop/ui', '@clothing-shop/utils', '@clothing-shop/types'],
  images: {
    domains: ['localhost', 'res.cloudinary.com', 'images.unsplash.com', 'lh3.googleusercontent.com'],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api',
  },
  // Security Headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://maps.googleapis.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: https: http://res.cloudinary.com https://maps.googleapis.com https://maps.gstatic.com",
              "connect-src 'self' http://localhost:5001 https://api.cloudinary.com https://maps.googleapis.com https://accounts.google.com",
              "frame-src 'self' https://www.google.com https://maps.google.com https://www.google.com/maps https://accounts.google.com",
              "frame-ancestors 'self'",
            ].join('; ')
          }
        ],
      },
    ]
  },
}

module.exports = nextConfig
