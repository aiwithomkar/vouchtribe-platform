'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Loader2, ArrowRight } from 'lucide-react'
import { analytics } from '@/lib/analytics'

interface BrandResult {
  id: string
  name: string
  slug: string
  category: string | null
}

/**
 * Hero brand search - lets anyone (logged-in or not) jump straight to a brand profile.
 *
 * Why this matters on the landing page:
 *   - Creators with a name in mind skip the CTA flow
 *   - Brands curious whether they're listed can self-check
 *   - It's a "search box" trust signal: "yes, we have the data"
 *
 * Implementation notes:
 *   - Debounced 200ms - avoids spamming /api/brands/search on every keystroke
 *   - Aborts in-flight requests on new input (prevents stale results overwriting fresh ones)
 *   - Click-outside closes the dropdown
 *   - Keyboard: ↑/↓ to navigate, Enter to open, Escape to close
 */
export function BrandSearchHero() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<BrandResult[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)
  const containerRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const router = useRouter()

  // Debounced search - fires 200ms after typing stops
  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      setLoading(false)
      return
    }
    setLoading(true)
    const t = setTimeout(async () => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      try {
        const res = await fetch(`/api/brands/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        if (!res.ok) throw new Error('Search failed')
        const data = (await res.json()) as BrandResult[]
        setResults(data)
        setActiveIdx(-1)
      } catch (err) {
        // AbortError is expected when typing fast - ignore it
        if ((err as Error).name !== 'AbortError') console.error(err)
      } finally {
        setLoading(false)
      }
    }, 200)
    return () => clearTimeout(t)
  }, [query])

  // Close on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function navigateToBrand(slug: string) {
    // Fire BEFORE the navigation so the event makes it into dataLayer before
    // the SPA route change triggers GTM's pageview reset.
    analytics.brandSearched(query)
    setOpen(false)
    router.push(`/brands/${slug}`)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx((i) => Math.max(i - 1, -1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (activeIdx >= 0 && results[activeIdx]) {
        navigateToBrand(results[activeIdx].slug)
      } else if (results[0]) {
        // No selection but results exist → open the first
        navigateToBrand(results[0].slug)
      } else if (query.trim()) {
        // No results → take user to brands page with the query
        router.push(`/brands?q=${encodeURIComponent(query)}`)
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const showDropdown = open && query.trim().length > 0

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="buffer-search-field">
        <Search size={16} className="pointer-events-none shrink-0 text-[#65706b]" />
        <input
          type="search"
          value={query}
          placeholder="Search a brand - e.g. Demo Studio"
          onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          className="flex-1 h-full pr-3 text-sm"
          // role="combobox" makes aria-expanded + aria-autocomplete valid
          // on this input. <input type="search"> has implicit role
          // "searchbox" which doesn't accept aria-expanded - Lighthouse
          // flagged the mismatch. Adding role here fixes it without
          // breaking screen-reader announcements when the dropdown opens.
          role="combobox"
          aria-label="Search brands"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls="brand-search-listbox"
        />
        {loading && <Loader2 size={16} className="animate-spin shrink-0 text-[#65706b]" />}
      </div>

      {showDropdown && (
        <div className="buffer-search-dropdown">
          {results.length === 0 && !loading ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm text-gray-500 mb-3">No brands match &ldquo;{query}&rdquo;</p>
              <button
                onClick={() => router.push(`/brands?q=${encodeURIComponent(query)}`)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#213130] hover:text-[#2d7d42]"
              >
                Browse all brands <ArrowRight size={12} />
              </button>
            </div>
          ) : (
            <ul id="brand-search-listbox" role="listbox">
              {results.map((b, idx) => (
                <li key={b.id} role="option" aria-selected={idx === activeIdx}>
                  <button
                    onClick={() => navigateToBrand(b.slug)}
                    onMouseEnter={() => setActiveIdx(idx)}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-100 ${
                      idx === activeIdx ? 'bg-[#e9f9df]' : 'hover:bg-[#f6f5ee]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{b.name}</p>
                      {b.category && <p className="text-xs text-gray-400 truncate">{b.category}</p>}
                    </div>
                    <ArrowRight size={14} className={`shrink-0 ${idx === activeIdx ? 'text-[#213130]' : 'text-gray-300'}`} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
