import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Villager images come from Nookipedia's image host.
    remotePatterns: [new URL('https://dodo.ac/np/images/**')],
  },
  turbopack: {
    rules: {
      // Tailwind CSS 4
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
}

export default nextConfig
