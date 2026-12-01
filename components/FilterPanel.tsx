'use client'

import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { NICHE_OPTIONS, FOLLOWER_BAND_LABELS, type FollowerBand } from '@/types/database'
import { X } from 'lucide-react'

interface Filters {
  niche: string
  collabType: string
  minRating: string
  redFlagOnly: boolean
  followerBand: string
}

interface FilterPanelProps {
  filters: Filters
  onChange: (filters: Filters) => void
}

const followerOptions = Object.entries(FOLLOWER_BAND_LABELS).map(([value, label]) => ({
  value,
  label,
}))

export function FilterPanel({ filters, onChange }: FilterPanelProps) {
  const hasFilters = filters.niche || filters.collabType || filters.minRating || filters.redFlagOnly || filters.followerBand

  return (
    <div className="space-y-4 rounded-xl border border-border bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Filters</h3>
        {hasFilters && (
          <button
            onClick={() => onChange({ niche: '', collabType: '', minRating: '', redFlagOnly: false, followerBand: '' })}
            className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
          >
            <X size={12} /> Clear
          </button>
        )}
      </div>

      <Select
        label="Niche"
        placeholder="All niches"
        value={filters.niche}
        onChange={(e) => onChange({ ...filters, niche: e.target.value })}
        options={NICHE_OPTIONS.map((n) => ({ value: n, label: n }))}
      />

      <Select
        label="Collab Type"
        placeholder="All types"
        value={filters.collabType}
        onChange={(e) => onChange({ ...filters, collabType: e.target.value })}
        options={[
          { value: 'paid', label: 'Paid' },
          { value: 'gifted', label: 'Gifted' },
          { value: 'barter', label: 'Barter' },
          { value: 'affiliate', label: 'Affiliate' },
        ]}
      />

      <Select
        label="Minimum Rating"
        placeholder="Any rating"
        value={filters.minRating}
        onChange={(e) => onChange({ ...filters, minRating: e.target.value })}
        options={[
          { value: '3', label: '3+ stars' },
          { value: '4', label: '4+ stars' },
          { value: '4.5', label: '4.5+ stars' },
        ]}
      />

      <Select
        label="Reviewer Follower Band"
        placeholder="All bands"
        value={filters.followerBand}
        onChange={(e) => onChange({ ...filters, followerBand: e.target.value })}
        options={followerOptions}
      />

      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input
          type="checkbox"
          checked={filters.redFlagOnly}
          onChange={(e) => onChange({ ...filters, redFlagOnly: e.target.checked })}
          className="rounded border-border"
        />
        Show only red-flagged brands
      </label>
    </div>
  )
}
