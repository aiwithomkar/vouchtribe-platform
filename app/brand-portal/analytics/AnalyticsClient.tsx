'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { BackLink } from '@/components/BackLink'
import { Badge } from '@/components/ui/Badge'
import { COLLAB_TYPE_LABELS, FOLLOWER_BAND_LABELS, RATE_BAND_LABELS } from '@/types/database'
import { Skeleton, CardSkeleton } from '@/components/Skeleton'

export function AnalyticsClient() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [brandId, setBrandId] = useState<string | null>(null)
  const [ratingDist, setRatingDist] = useState<Record<number, number>>({})
  const [collabDist, setCollabDist] = useState<Record<string, number>>({})
  const [bandDist, setBandDist] = useState<Record<string, number>>({})
  const [workAgainDist, setWorkAgainDist] = useState<Record<string, number>>({})
  const [totalReviews, setTotalReviews] = useState(0)

  useEffect(() => {
    async function load() {
      if (!user) return
      const supabase = createClient()

      const { data: brand } = await supabase
        .from('brands')
        .select('id')
        .eq('claimed_by', user.id)
        .single()

      if (!brand) { setLoading(false); return }
      setBrandId(brand.id)

      // Read via public_reviews view - same reason as /brand-portal/reviews:
      // the raw `reviews` RLS policy excludes brand_rep role. View is
      // anonymity-safe + already filters status='approved' AND not-is_removed
      // at the DB layer (migration 0012), so we drop the redundant
      // .eq('is_removed', false) filter.
      const { data: reviews } = await supabase
        .from('public_reviews')
        .select('rating_overall, collab_type, reviewer_follower_band, would_work_again')
        .eq('brand_id', brand.id)

      if (!reviews) { setLoading(false); return }
      setTotalReviews(reviews.length)

      // Rating distribution
      const rd: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      const cd: Record<string, number> = {}
      const bd: Record<string, number> = {}
      const wd: Record<string, number> = { yes: 0, no: 0, maybe: 0 }

      reviews.forEach((r: Record<string, unknown>) => {
        const rating = r.rating_overall as number
        if (rating >= 1 && rating <= 5) rd[rating] = (rd[rating] || 0) + 1
        const ct = r.collab_type as string
        cd[ct] = (cd[ct] || 0) + 1
        const fb = r.reviewer_follower_band as string
        bd[fb] = (bd[fb] || 0) + 1
        const wa = r.would_work_again as string
        if (wa) wd[wa] = (wd[wa] || 0) + 1
      })

      setRatingDist(rd)
      setCollabDist(cd)
      setBandDist(bd)
      setWorkAgainDist(wd)
      setLoading(false)
    }
    load()
  }, [user])

  if (loading) {
    return (
      <div className="max-w-4xl">
        <Skeleton className="h-4 w-36 mb-6" />
        <Skeleton className="h-8 w-36 mb-2" />
        <Skeleton className="h-4 w-48 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    )
  }
  if (!brandId) return <div className="text-center py-12 text-muted-foreground">No brand found.</div>

  const maxRating = Math.max(...Object.values(ratingDist), 1)
  const waPct = (k: string) => (totalReviews > 0 ? ((workAgainDist[k] || 0) / totalReviews) * 100 : 0)

  return (
    <div className="max-w-4xl animate-fade-up">
      <BackLink href="/brand-portal/dashboard" label="Back to dashboard" />
      <h1 className="text-2xl font-bold text-foreground mb-2">Analytics</h1>
      <p className="text-sm text-muted-foreground mb-8">Based on {totalReviews} review{totalReviews !== 1 ? 's' : ''}.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Rating distribution */}
        <div className="glass-subtle p-6">
          <h3 className="text-sm font-semibold text-foreground mb-4">Rating Distribution</h3>
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((r) => (
              <div key={r} className="flex items-center gap-3">
                <span className="text-xs font-medium text-muted-foreground w-4">{r}</span>
                <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${r >= 4 ? 'bg-primary' : r >= 3 ? 'bg-secondary' : 'bg-red-flag'}`}
                    style={{ width: `${((ratingDist[r] || 0) / maxRating) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground w-6 text-right">{ratingDist[r] || 0}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Collab type breakdown */}
        <div className="glass-subtle p-6">
          <h3 className="text-sm font-semibold text-foreground mb-4">Collab Type Breakdown</h3>
          <div className="space-y-3">
            {Object.entries(collabDist).sort((a, b) => b[1] - a[1]).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between">
                <span className="text-sm text-foreground">{COLLAB_TYPE_LABELS[type as keyof typeof COLLAB_TYPE_LABELS] ?? type}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{count}</span>
                  <span className="text-xs text-muted-foreground">({totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Follower band breakdown */}
        <div className="glass-subtle p-6">
          <h3 className="text-sm font-semibold text-foreground mb-4">Creator Follower Bands</h3>
          <div className="space-y-3">
            {Object.entries(bandDist).sort((a, b) => b[1] - a[1]).map(([band, count]) => (
              <div key={band} className="flex items-center justify-between">
                <span className="text-sm text-foreground">{FOLLOWER_BAND_LABELS[band as keyof typeof FOLLOWER_BAND_LABELS] ?? band}</span>
                <span className="text-sm font-medium">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Would work again */}
        <div className="glass-subtle p-6">
          <h3 className="text-sm font-semibold text-foreground mb-4">Would Work Again</h3>
          {totalReviews > 0 && (
            <div className="mb-4 flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div className="bg-primary transition-all duration-500" style={{ width: `${waPct('yes')}%` }} />
              <div className="bg-secondary transition-all duration-500" style={{ width: `${waPct('maybe')}%` }} />
              <div className="bg-red-flag transition-all duration-500" style={{ width: `${waPct('no')}%` }} />
            </div>
          )}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-primary">Yes</span>
              <span className="text-sm font-medium">{workAgainDist.yes || 0} ({totalReviews > 0 ? Math.round(((workAgainDist.yes || 0) / totalReviews) * 100) : 0}%)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-secondary-dark">Maybe</span>
              <span className="text-sm font-medium">{workAgainDist.maybe || 0} ({totalReviews > 0 ? Math.round(((workAgainDist.maybe || 0) / totalReviews) * 100) : 0}%)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-red-flag">No</span>
              <span className="text-sm font-medium">{workAgainDist.no || 0} ({totalReviews > 0 ? Math.round(((workAgainDist.no || 0) / totalReviews) * 100) : 0}%)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
