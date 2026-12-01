'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { SAFE_BRAND_COLUMNS } from '@/lib/safe-columns'
import { BrandCard } from '@/components/BrandCard'
import { Select } from '@/components/ui/Select'
import { Shield, Search, SlidersHorizontal } from 'lucide-react'
import type { Brand } from '@/types/database'
import { analytics } from '@/lib/analytics'

const CATEGORY_LINKS = [
  { slug: 'beauty', label: 'Beauty' },
  { slug: 'fashion', label: 'Fashion' },
  { slug: 'food-beverage', label: 'Food & Beverage' },
  { slug: 'tech-gadgets', label: 'Tech & Gadgets' },
  { slug: 'lifestyle-wellness', label: 'Lifestyle & Wellness' },
  { slug: 'entertainment-media', label: 'Entertainment & Media' },
  { slug: 'fintech', label: 'Fintech' },
  { slug: 'home-living', label: 'Home & Living' },
  { slug: 'travel-hospitality', label: 'Travel & Hospitality' },
  { slug: 'auto-mobility', label: 'Auto & Mobility' },
  { slug: 'edtech', label: 'Edtech' },
  { slug: 'kids-baby', label: 'Kids & Baby' },
]

type SortOption = 'most_reviewed' | 'highest_rated' | 'most_flags'

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortOption>('most_reviewed')
  const [minRating, setMinRating] = useState('')
  const [redFlagOnly, setRedFlagOnly] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [category, setCategory] = useState('')
  const [userRole, setUserRole] = useState<string>('')
  const [reviewCount, setReviewCount] = useState(0)
  const [isAdmin, setIsAdmin] = useState(false)
  // Threshold from platform settings (lib/platform-settings.ts default: 3)
  const REVIEWS_REQUIRED = 3

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const [{ data }, { data: { user } }] = await Promise.all([
        supabase.from('brands').select(SAFE_BRAND_COLUMNS).order('total_reviews', { ascending: false }).limit(500),
        supabase.auth.getUser(),
      ])
      setBrands((data as unknown as Brand[]) ?? [])

      if (user) {
        const { data: profile } = await supabase.from('profiles').select('role, review_count').eq('id', user.id).single()
        const role = profile?.role ?? ''
        setUserRole(role)
        setReviewCount(profile?.review_count ?? 0)
        setIsAdmin(role === 'admin')
      }

      setLoading(false)
    }
    load()
  }, [])

  const filtered = useMemo(() => {
    let result = brands.filter((b) => {
      if (search && !b.name.toLowerCase().includes(search.toLowerCase())) return false
      if (category && b.category !== category) return false
      if (minRating && (b.avg_overall ?? 0) < Number(minRating)) return false
      if (redFlagOnly && !b.is_red_flagged) return false
      return true
    })

    result.sort((a, b) => {
      switch (sort) {
        case 'most_reviewed': return b.total_reviews - a.total_reviews
        case 'highest_rated': return (b.avg_overall ?? 0) - (a.avg_overall ?? 0)
        case 'most_flags': return (b.is_red_flagged ? 1 : 0) - (a.is_red_flagged ? 1 : 0)
        default: return 0
      }
    })

    return result
  }, [brands, search, sort, category, minRating, redFlagOnly])

  if (loading) return <div className="bg-atlas atlas-grain min-h-screen"><div className="mx-auto max-w-6xl px-4 py-20 text-center text-stone-500">Loading brands...</div></div>

  return (
    <div className="bg-atlas atlas-grain min-h-screen">
    <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
      <div className="mb-10">
        <h1 className="font-serif-display text-5xl md:text-6xl text-stone-900 mb-3">Brand Directory</h1>
        <p className="text-stone-700 text-lg">
          See how brands score based on real creator experiences.
        </p>
      </div>

      {/* Search + Sort + Filter Toggle - glass treatment */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          {/* pointer-events-none lets clicks fall through to the input. */}
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none z-10" />
          <input
            // !pl-12 forces Tailwind's left-padding to override the
            // `padding: 12px 24px` shorthand baked into .glass-pill - without
            // the `!` modifier the shorthand wins and text starts at 24px,
            // colliding with the icon at left-4.
            className="w-full glass-pill !pl-12 pr-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
            placeholder="Search brands..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={sort}
          onChange={(e) => {
            const v = e.target.value as SortOption
            setSort(v)
            analytics.brandsFiltered('sort', v)
          }}
          options={[
            { value: 'most_reviewed', label: 'Most Reviewed' },
            { value: 'highest_rated', label: 'Highest Rated' },
            { value: 'most_flags', label: 'Most Red Flags' },
          ]}
          className="w-44"
        />
        {/* Category filter - empty value means "all categories". The values
            here must match the canonical category strings stored in
            brands.category (set by admin via /admin/brands or by review-flow
            new-brand creation). Curated to a short list per product spec. */}
        <Select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value)
            if (e.target.value) analytics.brandsFiltered('category', e.target.value)
          }}
          options={[
            { value: '', label: 'All categories' },
            { value: 'Beauty', label: 'Beauty' },
            { value: 'Fashion', label: 'Fashion' },
            { value: 'Food & Beverage', label: 'Food & Beverage' },
            { value: 'Tech & Gadgets', label: 'Tech & Gadgets' },
            { value: 'Lifestyle & Wellness', label: 'Lifestyle & Wellness' },
            { value: 'Entertainment & Media', label: 'Entertainment & Media' },
            { value: 'Fintech', label: 'Fintech' },
            { value: 'Home & Living', label: 'Home & Living' },
            { value: 'Travel & Hospitality', label: 'Travel & Hospitality' },
            { value: 'Auto & Mobility', label: 'Auto & Mobility' },
            { value: 'Edtech', label: 'Edtech' },
            { value: 'Kids & Baby', label: 'Kids & Baby' },
            { value: 'Other', label: 'Other' },
          ]}
          className="w-48"
        />
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors ${
            showFilters ? 'bg-primary/10 border-primary text-primary' : 'border-border text-muted-foreground hover:border-primary/50'
          }`}
        >
          <SlidersHorizontal size={16} />
          Filters
        </button>
      </div>

      <div className="flex gap-6">
        {/* Filter Panel - simplified for brands */}
        {showFilters && (
          <div className="w-64 shrink-0 space-y-4 rounded-xl border border-border bg-card p-4">
            <h3 className="text-sm font-semibold text-foreground">Filters</h3>
            <Select
              label="Minimum Rating"
              placeholder="Any rating"
              value={minRating}
              onChange={(e) => {
                const v = e.target.value
                setMinRating(v)
                if (v) analytics.brandsFiltered('min_rating', v)
              }}
              options={[
                { value: '3', label: '3+ stars' },
                { value: '4', label: '4+ stars' },
                { value: '4.5', label: '4.5+ stars' },
              ]}
            />
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={redFlagOnly}
                onChange={(e) => {
                  setRedFlagOnly(e.target.checked)
                  analytics.brandsFiltered('red_flag_only', e.target.checked)
                }}
                className="accent-primary"
              />
              Show only red-flagged brands
            </label>
            {(minRating || redFlagOnly) && (
              <button
                onClick={() => { setMinRating(''); setRedFlagOnly(false) }}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Brand Grid */}
        <div className="flex-1">
          {/* Result count */}
          <p className="text-sm text-stone-500 mb-4">
            {filtered.length} {filtered.length === 1 ? 'brand' : 'brands'}
            {category ? ` in ${category}` : ''}
            {search ? ` matching "${search}"` : ''}
          </p>
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((brand) => {
                const brandReviewCount = brand.total_reviews ?? 0
                const isFullMember = userRole === 'full_member'
                const isMember = userRole === 'member'

                const isForceLocked = brand.is_directory_locked && !isAdmin
                // Only full_member and admin have unlocked access to brand reviews
                const accessLocked = !isAdmin && !isFullMember
                // full_member on a brand with no reviews yet
                const emptyLocked = isFullMember && brandReviewCount === 0
                const isLocked = isForceLocked || accessLocked || emptyLocked

                const lockMessage = (() => {
                  if (isAdmin) return undefined
                  if (isFullMember) return brandReviewCount === 0 ? 'Be the first to review' : undefined
                  if (isMember) {
                    const remaining = Math.max(0, REVIEWS_REQUIRED - reviewCount)
                    return remaining > 0
                      ? `Write ${remaining} more review${remaining !== 1 ? 's' : ''} to unlock`
                      : 'Unlock processing — check back soon'
                  }
                  return 'Apply to access creator reviews'
                })()

                return (
                  <BrandCard
                    key={brand.id}
                    brand={brand}
                    isLocked={isLocked}
                    lockMessage={lockMessage}
                  />
                )
              })}
            </div>
          ) : (
            <div className="text-center py-20">
              <Shield size={48} className="mx-auto text-muted-foreground mb-4" />
              <h2 className="text-lg font-semibold text-foreground mb-2">No brands found</h2>
              <p className="text-muted-foreground">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      </div>
      {/* SEO category nav — secondary, below the grid so it doesn't read as a filter */}
      <div className="mt-16 pt-8 border-t border-border/60">
        <p className="text-xs text-stone-400 mb-3">Browse our guides by category:</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_LINKS.map(({ slug, label }) => (
            <Link
              key={slug}
              href={`/brands/category/${slug}`}
              className="text-xs px-3 py-1 rounded-full border border-border text-stone-400 hover:text-stone-600 hover:border-stone-300 transition-colors"
            >
              {label}
            </Link>
          ))}
          <Link
            href="/brands/top-rated"
            className="text-xs px-3 py-1 rounded-full border border-border text-stone-400 hover:text-stone-600 hover:border-stone-300 transition-colors"
          >
            Top Rated
          </Link>
          <Link
            href="/brands/red-flags"
            className="text-xs px-3 py-1 rounded-full border border-border text-stone-400 hover:text-stone-600 hover:border-stone-300 transition-colors"
          >
            Red Flags
          </Link>
        </div>
      </div>
    </div>
    </div>
  )
}
