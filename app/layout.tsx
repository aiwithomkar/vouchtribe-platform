import type { Metadata } from 'next'
import Script from 'next/script'
import { AuthProvider } from '@/components/AuthProvider'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/outfit'
import './globals.css'

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL('https://vouchtribe.example.invalid'),
  title: {
    default: 'VouchTribe - Honest Brand Collab Reviews by Verified Creators',
    template: '%s | VouchTribe',
  },
  description: 'India\'s first platform where verified creators anonymously review brand collab experiences. Check pay timelines, creative freedom, red flags and more before you say yes.',
  keywords: ['creator reviews', 'brand reviews', 'influencer', 'collab reviews', 'India', 'brand collab', 'pay timeline', 'creative freedom'],
  authors: [{ name: 'VouchTribe' }],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'VouchTribe',
    title: 'VouchTribe - Know the brand before you say yes',
    description: 'Anonymous reviews from verified Indian creators. Real experiences. No guessing.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VouchTribe - Know the brand before you say yes',
    description: 'Anonymous reviews from verified Indian creators. Real experiences. No guessing.',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: '/favicon.ico',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="h-full antialiased" style={{ colorScheme: 'light' }}>
      <head>
        {/* Organization JSON-LD — tells search engines and LLMs what VouchTribe
            is as an entity. Placed once in root layout so it appears on every page. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'VouchTribe',
              url: 'https://vouchtribe.example.invalid',
              logo: 'https://vouchtribe.example.invalid/icon.png',
              description: "India's verified creator-protection platform for anonymous brand-collab reviews. Covers pay timelines, creative freedom, communication, and red flags.",
              sameAs: [
                'https://example.invalid/demo-creator',
              ],
            }),
          }}
        />
        {/* Google Tag Manager - head script. Loads after hydration so it doesn't
            block initial paint, but early enough to capture pageview events. */}
        {GTM_ID && (
          <Script
            id="gtm-script"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','${GTM_ID}');
              `,
            }}
          />
        )}
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans" style={{ background: '#FFFFFF', color: '#111111' }}>
        {/* GTM noscript fallback - for users with JS disabled. */}
        {GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
