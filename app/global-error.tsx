'use client'

// Global error boundary that catches errors in React tree rendering.
//
// Next.js App Router calls this component when an uncaught error escapes
// every other error.tsx. We forward it to Sentry so production crashes
// show up in the dashboard.
//
// IMPORTANT: this file MUST include its own <html> and <body> because it
// REPLACES the root layout when an error occurs. The standard layout's
// AuthProvider/Navbar etc. are NOT mounted here.

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="en">
      <body>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ textAlign: 'center', maxWidth: 480 }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.75rem', color: '#0F172A' }}>
              Something went wrong
            </h1>
            <p style={{ fontSize: '0.9rem', color: '#64748B', marginBottom: '1.5rem' }}>
              Our team has been notified. Try reloading the page - if it keeps happening, please reach out at hello@vouchtribe.example.invalid.
            </p>
            <button
              onClick={() => reset()}
              style={{ background: '#E11D48', color: 'white', padding: '0.6rem 1.4rem', borderRadius: '999px', border: 'none', fontWeight: 600, cursor: 'pointer' }}
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  )
}
