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
  // Security Headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: https: https://res.cloudinary.com",
              `connect-src 'self' ${(() => {
                try {
                  return process.env.NEXT_PUBLIC_API_URL ? new URL(process.env.NEXT_PUBLIC_API_URL).origin : 'https://api.yourdomain.com';
                } catch {
                  return 'https://api.yourdomain.com';
                }
              })()} https://api.cloudinary.com https://accounts.google.com`,
              "frame-src 'self' https://accounts.google.com",
            ].join('; ')
          }
        ],
      },
    ]
  },
}

module.exports = nextConfig
