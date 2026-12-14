import { Analytics } from '@vercel/analytics/react'
import { IBM_Plex_Sans } from 'next/font/google'

import type { Metadata, Viewport } from 'next'

// Global styles last, after next/font, so the font class keeps its place in the cascade
import './globals.css'

const plex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'NookDoku · Animal Crossing villager grid puzzle',
  description: 'Fill a 3×3 grid with Animal Crossing villagers who fit each row and column.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#eeefe9',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plex.variable} font-sans antialiased`}>
      <body className="bg-canvas text-body">
        {children}
        {/* Vercel Analytics only reports from production deployments */}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
