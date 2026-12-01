'use client'

import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { SAFE_BRAND_COLUMNS } from '@/lib/safe-columns'
import { BackLink } from '@/components/BackLink'
import { Select } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { FOLLOWER_BAND_LABELS, NICHE_OPTIONS, RATE_BAND_LABELS, COLLAB_TYPE_LABELS } from '@/types/database'
import type { Brand, FollowerBand, CollabType } from '@/types/database'
import { TrendingUp } from 'lucide-react'
import Link from 'next/link'

interface CollabBrand extends Brand {
  matchingReviews: number
  topRateBand: string | null
  topCollabType: string | null
  topDeliverable: string | null
}

export function CollabDiscoveryClient() {
  const { user } = useAuth()
  const [brands, setBrands] = useState<CollabBrand[]>([])
  const [loading, setLoading] = useState(true)

  // Filters - pre-filled from profile
  const [niche, setNiche] = useState('')
  const [followerBand, setFollowerBand] = useState('')
  const [collabType, setCollabType] = useState('')
  const [timePeriod, setTimePeriod] = useState('90')
  const [sort, setSort] = useState<'most_active' | 'highest_rated' | 'newest'>('most_active')
  const [profileLoaded, setProfileLoaded] = useState(false)

  // Load profile to pre-fill filters
  useEffect(() => {
    async function loadProfile() {
      if (!user) return
      const supabase = createClient()
      const { data: profile } = await supabase
        .from('profiles')
        .select('niche, follower_band')
        .eq('id', user.id)
        .single()
      if (profile) {
        setNiche(profile.niche?.[0] ?? '')
        setFollowerBand(profile.follower_band ?? '')
      }
      setProfileLoaded(true)
    }
    loadProfile()
  }, [user])

  // Fetch matching reviews when filters change
  useEffect(() => {
    if (!profileLoaded) return
    async function fetchData() {
      setLoading(true)
      const supabase = createClient()
      const daysAgo = new Date(Date.now() - parseInt(timePeriod) * 24 * 60 * 60 * 1000).toISOString()

      let query = supabase
        .from('reviews')
        .select('brand_id, rate_band, collab_type, deliverables, rating_overall')
        .eq('is_removed', false)
        .eq('status', 'approved')
        .gte('created_at', daysAgo)

      if (niche) query = query.contains('reviewer_niche', [niche])
      if (followerBand) query = query.eq('followers_at_collab', followerBand as FollowerBand)
      if (collabType) query = query.eq('collab_type', collabType as CollabType)

      const { data: reviews } = await query

      if (!reviews || reviews.length === 0) {
        setBrands([])
        setLoading(false)
        return
      }

      // Aggregate by brand
      const brandMap = new Map<string, {
        count: number
        totalScore: number
        rates: Record<string, number>
        collabTypes: Record<string, number>
        deliverables: Record<string, number>
      }>()

      reviews.forEach((r: Record<string, unknown>) => {
        const bid = r.brand_id as string
        const existing = brandMap.get(bid) || { count: 0, totalScore: 0, rates: {}, collabTypes: {}, deliverables: {} }
        existing.count++
        existing.totalScore += (r.rating_overall as number) ?? 0
        const rate = r.rate_band as string
        if (rate) existing.rates[rate] = (existing.rates[rate] || 0) + 1
        const ct = r.collab_type as string
        if (ct) existing.collabTypes[ct] = (existing.collabTypes[ct] || 0) + 1
        const dels = r.deliverables as string[] | null
        dels?.forEach(d => { existing.deliverables[d] = (existing.deliverables[d] || 0) + 1 })
        brandMap.set(bid, existing)
      })

      // Get brand details
      const brandIds = Array.from(brandMap.keys())
      const { data: brandData } = await supabase
        .from('brands')
        .select(SAFE_BRAND_COLUMNS)
        .in('id', brandIds)

      if (!brandData) { setBrands([]); setLoading(false); return }

      const topOf = (map: Record<string, number>) => {
        const entries = Object.entries(map)
        return entries.length > 0 ? entries.sort((a, b) => b[1] - a[1])[0][0] : null
      }

      const result: CollabBrand[] = (brandData as unknown as Brand[]).map(b => {
        const agg = brandMap.get(b.id)!
        return {
          ...b,
          matchingReviews: agg.count,
          topRateBand: topOf(agg.rates),
          topCollabType: topOf(agg.collabTypes),
          topDeliverable: topOf(agg.deliverables),
        }
      })

      setBrands(result)
      setLoading(false)
    }
    fetchData()
  }, [profileLoaded, niche, followerBand, collabType, timePeriod])

  const sorted = useMemo(() => {
    const copy = [...brands]
    switch (sort) {
      case 'most_active': return copy.sort((a, b) => b.matchingReviews - a.matchingReviews)
      case 'highest_rated': return copy.sort((a, b) => (b.avg_overall ?? 0) - (a.avg_overall ?? 0))
      case 'newest': return copy.sort((a, b) => b.matchingReviews - a.matchingReviews)
      default: return copy
    }
  }, [brands, sort])

  return (
    <div>
      <BackLink href="/dashboard" label="Back to dashboard" />

      <h1 className="text-2xl font-bold text-foreground mb-1">
        Brands doing collabs{niche ? ` in ${niche}` : ''}{followerBand ? ` with ${FOLLOWER_BAND_LABELS[followerBand as FollowerBand]} creators` : ''}
      </h1>
      <p className="text-sm text-muted-foreground mb-6">Real data from verified creator reviews.</p>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <Select
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          options={NICHE_OPTIONS.map(n => ({ value: n, label: n }))}
          placeholder="All niches"
          className="w-36"
        />
        <Select
          value={followerBand}
          onChange={(e) => setFollowerBand(e.target.value)}
          options={Object.entries(FOLLOWER_BAND_LABELS).map(([v, l]) => ({ value: v, label: l }))}
          placeholder="All follower bands"
          className="w-40"
        />
        <Select
          value={collabType}
          onChange={(e) => setCollabType(e.target.value)}
          options={Object.entries(COLLAB_TYPE_LABELS).map(([v, l]) => ({ value: v, label: l }))}
          placeholder="All collab types"
          className="w-36"
        />
        <Select
          value={timePeriod}
          onChange={(e) => setTimePeriod(e.target.value)}
          options={[
            { value: '30', label: 'Last 30 days' },
            { value: '60', label: 'Last 60 days' },
            { value: '90', label: 'Last 90 days' },
          ]}
          className="w-36"
        />
        <Select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          options={[
            { value: 'most_active', label: 'Most Active' },
            { value: 'highest_rated', label: 'Highest Rated' },
            { value: 'newest', label: 'Newest Activity' },
          ]}
          className="w-36"
        />
      </div>

      {/* Results */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading collabs...</div>
      ) : sorted.length === 0 ? (
        <div className="rounded-lg bg-card shadow-[var(--shadow-sm)] p-8 text-center">
          <TrendingUp size={32} className="mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">
            Not enough collab data for your niche and follower range yet. The more creators join, the better this gets.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sorted.map((brand) => (
            <Link
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className="rounded-lg bg-card shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 transition-all duration-200 p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-foreground">{brand.name}</h3>
                  {brand.category && <span className="text-xs text-muted-foreground">{brand.category}</span>}
                </div>
                <span className={`text-lg font-bold ${(brand.avg_overall ?? 0) >= 4 ? 'text-primary' : (brand.avg_overall ?? 0) >= 3 ? 'text-secondary-dark' : 'text-red-flag'}`}>
                  {brand.avg_overall?.toFixed(1) ?? '-'}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-3">
                <Badge variant="default">{brand.matchingReviews} matching review{brand.matchingReviews !== 1 ? 's' : ''}</Badge>
                {brand.topCollabType && <Badge variant="outline">{COLLAB_TYPE_LABELS[brand.topCollabType as keyof typeof COLLAB_TYPE_LABELS] ?? brand.topCollabType}</Badge>}
                {brand.topRateBand && brand.topRateBand !== 'none' && <Badge variant="outline">{RATE_BAND_LABELS[brand.topRateBand as keyof typeof RATE_BAND_LABELS] ?? brand.topRateBand}</Badge>}
                {brand.topDeliverable && <Badge variant="outline">{brand.topDeliverable}</Badge>}
              </div>

              <p className="text-xs text-muted-foreground">
                {brand.total_reviews} total reviews · {brand.would_work_again_pct?.toFixed(0) ?? '-'}% would work again
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
