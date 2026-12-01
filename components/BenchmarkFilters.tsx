'use client'

import { useState, useMemo } from 'react'
import { Select } from '@/components/ui/Select'
import { BenchmarkPdfExport } from '@/components/BenchmarkPdfExport'
import { RATE_BAND_LABELS, FOLLOWER_BAND_LABELS, NICHE_OPTIONS, DELIVERABLE_OPTIONS } from '@/types/database'

interface BenchmarkRow {
  niche: string
  follower_band: string
  deliverable: string
  rate_band: string
  count: number
}

export function BenchmarkFilters({ rows }: { rows: BenchmarkRow[] }) {
  const [nicheFilter, setNicheFilter] = useState('')
  const [bandFilter, setBandFilter] = useState('')
  const [deliverableFilter, setDeliverableFilter] = useState('')

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (nicheFilter && r.niche !== nicheFilter) return false
      if (bandFilter && r.follower_band !== bandFilter) return false
      if (deliverableFilter && r.deliverable !== deliverableFilter) return false
      return true
    })
  }, [rows, nicheFilter, bandFilter, deliverableFilter])

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-foreground">What are creators like you charging?</h1>
        <BenchmarkPdfExport rows={filtered} />
      </div>
      <p className="text-muted-foreground mb-6">
        Benchmarks from anonymous review data. Real numbers from real paid collabs.
      </p>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <Select
          value={nicheFilter}
          onChange={(e) => setNicheFilter(e.target.value)}
          options={NICHE_OPTIONS.map((n) => ({ value: n, label: n }))}
          placeholder="All niches"
          className="w-36"
        />
        <Select
          value={bandFilter}
          onChange={(e) => setBandFilter(e.target.value)}
          options={Object.entries(FOLLOWER_BAND_LABELS).map(([v, l]) => ({ value: v, label: l }))}
          placeholder="All follower bands"
          className="w-40"
        />
        <Select
          value={deliverableFilter}
          onChange={(e) => setDeliverableFilter(e.target.value)}
          options={DELIVERABLE_OPTIONS.map((d) => ({ value: d, label: d }))}
          placeholder="All deliverables"
          className="w-44"
        />
        {(nicheFilter || bandFilter || deliverableFilter) && (
          <button
            onClick={() => { setNicheFilter(''); setBandFilter(''); setDeliverableFilter('') }}
            className="text-xs text-muted-foreground hover:text-foreground px-2"
          >
            Clear
          </button>
        )}
      </div>

      {/* Results */}
      {filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((row, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground">
                  Creators in <strong>{row.niche}</strong> with{' '}
                  <strong>{FOLLOWER_BAND_LABELS[row.follower_band as keyof typeof FOLLOWER_BAND_LABELS]}</strong> followers
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  typically charge for <strong>{row.deliverable}</strong>
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-primary">
                  {RATE_BAND_LABELS[row.rate_band as keyof typeof RATE_BAND_LABELS]}
                </p>
                <p className="text-xs text-muted-foreground">{row.count} data points</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground">
          No benchmarks match your filters. Try broadening your selection.
        </div>
      )}
    </div>
  )
}
