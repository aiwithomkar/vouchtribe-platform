'use client'

import { useState, useCallback } from 'react'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { COLLAB_TYPE_LABELS, RATE_BAND_LABELS, DELIVERABLE_OPTIONS, FOLLOWER_BAND_LABELS } from '@/types/database'
import type { CollabType, RateBand } from '@/types/database'
import { Search, Plus, Building2 } from 'lucide-react'

interface BrandResult {
  id: string
  name: string
  slug: string
  category: string | null
}

export interface Step1Data {
  brand_name: string
  brand_id: string
  collab_platform: 'instagram' | 'youtube' | 'both' | ''
  followers_at_collab: string
  collab_source: string
  collab_type: CollabType | ''
  rate_band: RateBand | ''
  deliverables: string[]
  collab_month: string
  collab_year: string
}

interface Step1Props {
  data: Step1Data
  onChange: (data: Step1Data) => void
  onNext: () => void
}

const collabOptions = Object.entries(COLLAB_TYPE_LABELS).map(([v, l]) => ({ value: v, label: l }))
const rateOptions = Object.entries(RATE_BAND_LABELS).map(([v, l]) => ({ value: v, label: l }))
const monthOptions = Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1),
  label: new Date(2000, i).toLocaleString('en', { month: 'long' }),
}))
const currentYear = new Date().getFullYear()
const yearOptions = Array.from({ length: 5 }, (_, i) => ({
  value: String(currentYear - i),
  label: String(currentYear - i),
}))

export function Step1BrandDetails({ data, onChange, onNext }: Step1Props) {
  const [brandSearch, setBrandSearch] = useState(data.brand_name)
  const [searchResults, setSearchResults] = useState<BrandResult[]>([])
  const [showResults, setShowResults] = useState(false)
  const [debounce, setDebounce] = useState<ReturnType<typeof setTimeout> | null>(null)

  const isGiftedOrBarter = data.collab_type === 'gifted' || data.collab_type === 'barter'
  const rateValid = isGiftedOrBarter || data.rate_band !== ''
  const canProceed = data.brand_name && data.collab_platform && data.collab_type && rateValid && data.deliverables.length > 0 && data.collab_month && data.collab_year

  const searchBrands = useCallback((q: string) => {
    if (debounce) clearTimeout(debounce)
    if (q.length < 2) { setSearchResults([]); setShowResults(false); return }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/brands/search?q=${encodeURIComponent(q)}`)
        const results = await res.json()
        setSearchResults(results)
        setShowResults(true)
      } catch { /* ignore */ }
    }, 300)
    setDebounce(t)
  }, [debounce])

  function selectBrand(brand: BrandResult) {
    setBrandSearch(brand.name)
    onChange({ ...data, brand_name: brand.name, brand_id: brand.id })
    setShowResults(false)
  }

  function handleNewBrand() {
    // New brand: store the typed name with no brand_id. Category is set later
    // by an admin — creators don't categorize brands here.
    onChange({ ...data, brand_name: brandSearch, brand_id: '' })
    setShowResults(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="journal-heading text-3xl md:text-4xl">Step 1: Brand & Collab Details</h2>
        <p className="text-sm text-muted-foreground mt-1">Tell us about the brand and collab.</p>
      </div>

      {/* Brand search with autocomplete */}
      <div className="relative">
        <label className="block text-sm font-semibold text-foreground mb-1">Brand Name</label>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            className="journal-input w-full rounded-2xl border pl-9 pr-3 py-3 text-base sm:text-sm focus:outline-none"
            placeholder="Search for a brand..."
            value={brandSearch}
            onChange={(e) => {
              setBrandSearch(e.target.value)
              onChange({ ...data, brand_name: e.target.value, brand_id: '' })
              searchBrands(e.target.value)
            }}
            onFocus={() => searchResults.length > 0 && setShowResults(true)}
          />
        </div>

        {showResults && (
          <div className="absolute z-10 w-full mt-2 rounded-2xl border border-primary/10 bg-white shadow-lg divide-y divide-border max-h-60 overflow-y-auto">
            {searchResults.map((brand) => (
              <button
                key={brand.id}
                type="button"
                onClick={() => selectBrand(brand)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-primary/5 transition-colors text-left cursor-pointer"
              >
                <Building2 size={16} className="text-muted-foreground shrink-0" />
                <div>
                  <p className="text-sm font-medium text-foreground">{brand.name}</p>
                  {brand.category && <p className="text-xs text-muted-foreground">{brand.category}</p>}
                </div>
              </button>
            ))}
            {brandSearch.length >= 2 && (
              <button
                type="button"
                onClick={handleNewBrand}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-primary/5 transition-colors text-left cursor-pointer text-primary"
              >
                <Plus size={16} className="shrink-0" />
                <p className="text-sm font-medium">Add &ldquo;{brandSearch}&rdquo; as a new brand</p>
              </button>
            )}
          </div>
        )}

        {data.brand_id && (
          <p className="text-xs text-success mt-1">Brand found in directory</p>
        )}
      </div>

      <Select
        id="collab_platform"
        label="Platform this collab was for"
        value={data.collab_platform}
        onChange={(e) => onChange({ ...data, collab_platform: e.target.value as Step1Data['collab_platform'] })}
        options={[
          { value: 'instagram', label: 'Instagram' },
          { value: 'youtube', label: 'YouTube' },
          { value: 'both', label: 'Both' },
        ]}
        placeholder="Select platform"
        required
        className="journal-input"
      />

      <Select
        id="followers_at_collab"
        label="Followers at the time of this collab"
        value={data.followers_at_collab}
        onChange={(e) => onChange({ ...data, followers_at_collab: e.target.value })}
        options={Object.entries(FOLLOWER_BAND_LABELS).map(([v, l]) => ({ value: v, label: l }))}
        placeholder="Select your follower count then"
        className="journal-input"
      />

      {/* How did you get this collab */}
      <div className="space-y-1">
        <label className="block text-sm font-semibold text-foreground">How did you get this collab?</label>
        <div className="flex flex-wrap gap-2">
          {[
            'Brand reached out to me',
            'I pitched them',
            'Through my agency',
            'Through a platform',
            'Mutual connection / referral',
            'Applied to their campaign',
          ].map((source) => (
            <button
              key={source}
              type="button"
              onClick={() => onChange({ ...data, collab_source: data.collab_source === source ? '' : source })}
              className={`rounded-full px-3.5 py-2 text-sm border transition-colors cursor-pointer ${
                data.collab_source === source
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'border-primary/15 bg-white/50 text-muted-foreground hover:border-primary/50 hover:bg-white'
              }`}
            >
              {source}
            </button>
          ))}
        </div>
      </div>

      <Select
        id="collab_type"
        label="Collab Type"
        value={data.collab_type}
        onChange={(e) => {
          const type = e.target.value as CollabType
          const newData = { ...data, collab_type: type }
          // Auto-set rate to 'none' for gifted/barter
          if (type === 'gifted' || type === 'barter') {
            newData.rate_band = 'none'
          } else if (data.rate_band === 'none') {
            newData.rate_band = ''
          }
          onChange(newData)
        }}
        options={collabOptions}
        placeholder="Select type"
        required
        className="journal-input"
      />

      {/* Rate band - hidden/auto for gifted/barter */}
      {!isGiftedOrBarter && (
        <Select
          id="rate_band"
          label="Roughly how much were you paid?"
          value={data.rate_band}
          onChange={(e) => onChange({ ...data, rate_band: e.target.value as RateBand })}
          options={rateOptions.filter(o => o.value !== 'none')}
          placeholder="Select range"
          required
          className="journal-input"
        />
      )}
      {isGiftedOrBarter && (
        <div className="rounded-2xl border border-primary/10 bg-primary/5 p-3 text-sm text-muted-foreground">
          Rate: N/A ({data.collab_type === 'gifted' ? 'Gifted - products only' : 'Barter - exchange for content'})
        </div>
      )}

      {/* Deliverables multi-select */}
      <div className="space-y-1">
        <label className="block text-sm font-semibold text-foreground">Deliverables Requested</label>
        <div className="flex flex-wrap gap-2">
          {DELIVERABLE_OPTIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() =>
                onChange({
                  ...data,
                  deliverables: data.deliverables.includes(d)
                    ? data.deliverables.filter((x) => x !== d)
                    : [...data.deliverables, d],
                })
              }
              className={`rounded-full px-3.5 py-2 text-sm border transition-colors cursor-pointer ${
                data.deliverables.includes(d)
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'border-primary/15 bg-white/50 text-muted-foreground hover:border-primary/50 hover:bg-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Month/Year */}
      <div className="grid grid-cols-2 gap-4">
        <Select
          id="collab_month"
          label="Month of Collab"
          value={data.collab_month}
          onChange={(e) => onChange({ ...data, collab_month: e.target.value })}
          options={monthOptions}
          placeholder="Month"
          required
          className="journal-input"
        />
        <Select
          id="collab_year"
          label="Year"
          value={data.collab_year}
          onChange={(e) => onChange({ ...data, collab_year: e.target.value })}
          options={yearOptions}
          placeholder="Year"
          required
          className="journal-input"
        />
      </div>

      <div className="pt-4">
        <Button onClick={onNext} disabled={!canProceed} className="journal-cta w-full">
          Continue to Ratings
        </Button>
      </div>
    </div>
  )
}
