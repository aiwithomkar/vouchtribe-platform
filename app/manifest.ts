import type { MetadataRoute } from 'next'

// Web App Manifest - makes VouchTribe installable as a PWA on Android/Chrome
// and provides theme colors for the iOS Safari URL bar.
//
// Next.js App Router serves this at /manifest.webmanifest and auto-emits
// the <link rel="manifest"> tag - no changes needed in app/layout.tsx.
//
// Source PNGs live in /public; the 192/512 sizes are Google's required sizes
// for PWA installability, and `purpose: 'maskable'` lets Android crop the
// icon into circle/squircle shapes without clipping the brand mark.

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'VouchTribe',
    short_name: 'VouchTribe',
    description:
      "India's first creator-to-creator brand review platform. Honest, anonymous reviews of brand collab experiences by verified Indian creators.",
    start_url: '/',
    display: 'standalone',
    background_color: '#F8F4EB',
    theme_color: '#1F4F35',
    icons: [
      {
        src: '/web-app-manifest-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/web-app-manifest-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
