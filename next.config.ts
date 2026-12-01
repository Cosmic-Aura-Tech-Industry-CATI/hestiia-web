import type { NextConfig } from 'next'

const defaultBackend =
  process.env.NODE_ENV === 'production'
    ? 'https://api.hestiiarestaurant.com'
    : 'http://localhost:5000'

const backendOrigin = (process.env.BACKEND_URL || defaultBackend).replace(/\/$/, '')

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendOrigin}/api/:path*`,
      },
      {
        source: '/uploads/:path*',
        destination: `${backendOrigin}/uploads/:path*`,
      },
    ]
  },
}

export default nextConfig
