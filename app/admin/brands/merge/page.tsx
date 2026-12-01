'use client'
import { BackLink } from "@/components/BackLink"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { StarRating } from '@/components/StarRating'
import { Search, ArrowRight, AlertTriangle, CheckCircle, Merge } from 'lucide-react'

interface BrandResult {
  id: string
  name: string
  slug: string
  category: string | null
  total_reviews: number
  avg_overall: number | null
}

export default function BrandMergePage() {
  const [keepBrand, setKeepBrand] = useState<BrandResult | null>(null)
  const [mergeBrand, setMergeBrand] = useState<BrandResult | null>(null)
  const [searchKeep, setSearchKeep] = useState('')
  const [searchMerge, setSearchMerge] = useState('')
  const [resultsKeep, setResultsKeep] = useState<BrandResult[]>([])
  const [resultsMerge, setResultsMerge] = useState<BrandResult[]>([])
  const [showKeep, setShowKeep] = useState(false)
  const [showMerge, setShowMerge] = useState(false)
  const [merging, setMerging] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [debounce, setDebounce] = useState<ReturnType<typeof setTimeout> | null>(null)

  const search = useCallback((q: string, setter: typeof setResultsKeep, show: typeof setShowKeep) => {
    if (debounce) clearTimeout(debounce)
    if (q.length < 2) { setter([]); show(false); return }
    const t = setTimeout(async () => {
      const res = await fetch(`/api/brands/search?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      setter(data)
      show(true)
    }, 300)
    setDebounce(t)
  }, [debounce])

  async function handleMerge() {
    if (!keepBrand || !mergeBrand) return
    setMerging(true)
    setError('')

    const res = await fetch('/api/admin/brands/merge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keep_brand_id: keepBrand.id, merge_brand_id: mergeBrand.id }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'Merge failed')
      setMerging(false)
      return
    }

    setDone(true)
    setMerging(false)
  }

  if (done) {
    return (
      <div className="text-center py-16">
        <CheckCircle size={48} className="mx-auto text-success mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">Brands merged</h2>
        <p className="text-muted-foreground mb-4">
          All reviews from &ldquo;{mergeBrand?.name}&rdquo; have been moved to &ldquo;{keepBrand?.name}&rdquo;. Scores recalculated.
        </p>
        <Button onClick={() => { setDone(false); setKeepBrand(null); setMergeBrand(null); setSearchKeep(''); setSearchMerge('') }}>
          Merge Another
        </Button>
      </div>
    )
  }

  return (
    <div>
      <BackLink href="/admin/brands" label="Back to brands" />
      <h1 className="text-2xl font-bold text-foreground mb-2">Merge Brands</h1>
      <p className="text-sm text-muted-foreground mb-8">
        Merge duplicate brands. All reviews from the duplicate will be moved to the brand you keep.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-start">
        {/* Keep brand */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-2">Brand to KEEP</h3>
          {keepBrand ? (
            <div className="rounded-xl border-2 border-success bg-card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">{keepBrand.name}</p>
                  <p className="text-xs text-muted-foreground">{keepBrand.total_reviews} reviews</p>
                </div>
                <button onClick={() => setKeepBrand(null)} className="text-xs text-muted-foreground hover:text-foreground">Change</button>
              </div>
            </div>
          ) : (
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                className="w-full rounded-lg border border-border bg-card pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Search brand to keep..."
                value={searchKeep}
                onChange={(e) => { setSearchKeep(e.target.value); search(e.target.value, setResultsKeep, setShowKeep) }}
              />
              {showKeep && resultsKeep.length > 0 && (
                <div className="absolute z-10 w-full mt-1 rounded-lg border border-border bg-card shadow-lg divide-y divide-border max-h-48 overflow-y-auto">
                  {resultsKeep.map((b) => (
                    <button key={b.id} onClick={() => { setKeepBrand(b); setShowKeep(false) }}
                      className="w-full px-3 py-2 text-left hover:bg-muted text-sm cursor-pointer">
                      <span className="font-medium">{b.name}</span>
                      <span className="text-muted-foreground ml-2">({b.total_reviews} reviews)</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Arrow */}
        <div className="hidden md:flex items-center justify-center pt-8">
          <ArrowRight size={24} className="text-muted-foreground" />
        </div>

        {/* Merge (delete) brand */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-2">Brand to DELETE (duplicate)</h3>
          {mergeBrand ? (
            <div className="rounded-xl border-2 border-destructive/50 bg-card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">{mergeBrand.name}</p>
                  <p className="text-xs text-muted-foreground">{mergeBrand.total_reviews} reviews will be moved</p>
                </div>
                <button onClick={() => setMergeBrand(null)} className="text-xs text-muted-foreground hover:text-foreground">Change</button>
              </div>
            </div>
          ) : (
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                className="w-full rounded-lg border border-border bg-card pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Search duplicate brand..."
                value={searchMerge}
                onChange={(e) => { setSearchMerge(e.target.value); search(e.target.value, setResultsMerge, setShowMerge) }}
              />
              {showMerge && resultsMerge.length > 0 && (
                <div className="absolute z-10 w-full mt-1 rounded-lg border border-border bg-card shadow-lg divide-y divide-border max-h-48 overflow-y-auto">
                  {resultsMerge.filter(b => b.id !== keepBrand?.id).map((b) => (
                    <button key={b.id} onClick={() => { setMergeBrand(b); setShowMerge(false) }}
                      className="w-full px-3 py-2 text-left hover:bg-muted text-sm cursor-pointer">
                      <span className="font-medium">{b.name}</span>
                      <span className="text-muted-foreground ml-2">({b.total_reviews} reviews)</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Confirm */}
      {keepBrand && mergeBrand && (
        <div className="mt-8 rounded-xl border border-border bg-card p-6">
          <div className="flex items-start gap-3 mb-4">
            <AlertTriangle size={20} className="text-warning mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">This action is irreversible.</p>
              <p className="text-sm text-muted-foreground">
                All {mergeBrand.total_reviews} reviews from &ldquo;{mergeBrand.name}&rdquo; will be moved to &ldquo;{keepBrand.name}&rdquo;.
                The brand &ldquo;{mergeBrand.name}&rdquo; will be permanently deleted.
              </p>
            </div>
          </div>

          {error && <p className="text-sm text-destructive mb-4">{error}</p>}

          <Button onClick={handleMerge} disabled={merging} variant="destructive">
            <Merge size={16} className="mr-2" />
            {merging ? 'Merging...' : `Merge into "${keepBrand.name}"`}
          </Button>
        </div>
      )}
    </div>
  )
}
