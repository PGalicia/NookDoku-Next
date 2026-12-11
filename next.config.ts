import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Villager images come from Nookipedia's image host.
    remotePatterns: [new URL('https://dodo.ac/np/images/**')],
  },
  // This is to prevent useEffect triggering twice
  reactStrictMode: false,
}

export default nextConfig
