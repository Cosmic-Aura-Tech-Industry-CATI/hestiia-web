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
    // /api/* is handled by src/app/api/[...path]/route.ts to strip browser Origin headers and avoid CORS 500s
    return [
      {
        source: '/uploads/:path*',
        destination: `${backendOrigin}/uploads/:path*`,
      },
    ]
  },
}

export default nextConfig
