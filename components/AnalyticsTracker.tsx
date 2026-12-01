'use client'

// Tiny client-only "fire-once on mount" tracker components.
//
// Why these exist:
//   Server components (e.g. /brands/[slug], /benchmarks) can't call analytics.*
//   directly - the helpers run in the browser. Instead they render one of these
//   trackers, which fires its event from a useEffect on mount.
//
// Each tracker is its own export (rather than one generic component with a
// switch) so callsites stay readable: `<BrandViewTracker name=... slug=... />`
// is more obvious than `<Tracker event="brand_viewed" params={...} />`.

import { useEffect, useRef } from 'react'
import { analytics } from '@/lib/analytics'

export function BrandViewTracker({ name, slug }: { name: string; slug: string }) {
  const fired = useRef(false)
  useEffect(() => {
    if (fired.current) return
    fired.current = true
    analytics.brandViewed(name, slug)
    // Persist a server-side view count (fire-and-forget). Never block render or
    // surface errors — the endpoint already swallows everything; this catch is
    // a final guard against network failures.
    fetch(`/api/brands/${encodeURIComponent(slug)}/view`, { method: 'POST', keepalive: true })
      .catch(() => {})
  }, [name, slug])
  return null
}

export function RateBenchmarkViewTracker() {
  const fired = useRef(false)
  useEffect(() => {
    if (fired.current) return
    fired.current = true
    analytics.rateBenchmarkViewed()
  }, [])
  return null
}
