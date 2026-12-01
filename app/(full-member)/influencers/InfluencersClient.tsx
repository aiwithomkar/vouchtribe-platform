'use client'

import { BackLink } from "@/components/BackLink"
import { useState, useEffect, useMemo } from 'react'
import { SAFE_PROFILE_COLUMNS } from '@/lib/safe-columns'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/Badge'
import { Select } from '@/components/ui/Select'
import { FollowerBadge } from '@/components/FollowerBadge'
import { PLATFORM_LABELS, FOLLOWER_BAND_LABELS, NICHE_OPTIONS, type Profile } from '@/types/database'
import { Users, Star, AtSign, Search } from 'lucide-react'

export function InfluencersClient() {
  const [creators, setCreators] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [nicheFilter, setNicheFilter] = useState('')
  const [platformFilter, setPlatformFilter] = useState('')
  const [bandFilter, setBandFilter] = useState('')

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase
        .from('profiles')
        .select(SAFE_PROFILE_COLUMNS)
        .in('role', ['member', 'full_member'])
        .eq('is_active', true)
        .order('review_count', { ascending: false })
        .limit(100)
      setCreators((data as unknown as Profile[]) ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const filtered = useMemo(() => {
    return creators.filter((c) => {
      if (search && !c.instagram_handle.toLowerCase().includes(search.toLowerCase()) && !c.city.toLowerCase().includes(search.toLowerCase())) return false
      if (nicheFilter && !c.niche.includes(nicheFilter)) return false
      if (platformFilter && c.platform !== platformFilter) return false
      if (bandFilter && c.follower_band !== bandFilter) return false
      return true
    })
  }, [creators, search, nicheFilter, platformFilter, bandFilter])

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading creators...</div>

  return (
    <div>
      <BackLink href="/dashboard" label="Back to dashboard" />
      <h1 className="text-2xl font-bold text-foreground mb-2">Creator Directory</h1>
      <p className="text-muted-foreground mb-6">Browse verified creators and see how many reviews they&apos;ve contributed.</p>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            className="w-full rounded-lg border border-border bg-card pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Search by handle or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={nicheFilter}
          onChange={(e) => setNicheFilter(e.target.value)}
          options={NICHE_OPTIONS.map((n) => ({ value: n, label: n }))}
          placeholder="All niches"
          className="w-36"
        />
        <Select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
          options={Object.entries(PLATFORM_LABELS).map(([v, l]) => ({ value: v, label: l }))}
          placeholder="All platforms"
          className="w-36"
        />
        <Select
          value={bandFilter}
          onChange={(e) => setBandFilter(e.target.value)}
          options={Object.entries(FOLLOWER_BAND_LABELS).map(([v, l]) => ({ value: v, label: l }))}
          placeholder="All follower bands"
          className="w-40"
        />
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((creator) => (
            <div key={creator.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <AtSign size={16} className="text-muted-foreground" />
                    <span className="font-medium text-foreground">@{creator.instagram_handle}</span>
                    {creator.is_founding_member && <Star size={14} className="text-secondary" />}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{creator.city}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge variant="outline">{PLATFORM_LABELS[creator.platform]}</Badge>
                  {Boolean((creator as unknown as Record<string, unknown>).is_agency_managed) && (
                    <Badge variant="default" className="text-xs">Agency Managed</Badge>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-3">
                {creator.niche.map((n: string) => (
                  <Badge key={n} variant="default">{n}</Badge>
                ))}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <FollowerBadge followerBand={creator.follower_band} />
                <span className="text-sm text-muted-foreground">
                  {creator.review_count} {creator.review_count === 1 ? 'review' : 'reviews'}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <Users size={48} className="mx-auto text-muted-foreground mb-4" />
          <h2 className="text-lg font-semibold text-foreground mb-2">No creators found</h2>
          <p className="text-muted-foreground">Try adjusting your filters.</p>
        </div>
      )}
    </div>
  )
}
