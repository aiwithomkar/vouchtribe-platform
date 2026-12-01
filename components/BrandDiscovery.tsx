'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { SAFE_BRAND_COLUMNS } from '@/lib/safe-columns'
import { StarRating } from '@/components/StarRating'
import { Badge } from '@/components/ui/Badge'
import type { Brand } from '@/types/database'
import Link from 'next/link'
import { TrendingUp, ArrowRight } from 'lucide-react'

interface BrandDiscoveryProps {
  niche: string[]
  followerBand: string
}

interface ActiveBrand extends Brand {
  recentReviewCount: number
}

export function BrandDiscovery({ niche, followerBand }: BrandDiscoveryProps) {
  const [brands, setBrands] = useState<ActiveBrand[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()

      // Find brands with recent reviews from creators with similar niche
      const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()

      const { data: recentReviews } = await supabase
        .from('reviews')
        .select('brand_id')
        .eq('is_removed', false)
        .eq('status', 'approved')
        .gte('created_at', ninetyDaysAgo)
        .overlaps('reviewer_niche', niche)

      if (!recentReviews || recentReviews.length === 0) {
        setLoading(false)
        return
      }

      // Count reviews per brand
      const brandCounts: Record<string, number> = {}
      recentReviews.forEach((r: { brand_id: string }) => {
        brandCounts[r.brand_id] = (brandCounts[r.brand_id] || 0) + 1
      })

      // Get top 8 brands by review count
      const topBrandIds = Object.entries(brandCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([id]) => id)

      const { data: brandData } = await supabase
        .from('brands')
        .select(SAFE_BRAND_COLUMNS)
        .in('id', topBrandIds)

      if (brandData) {
        const activeBrands: ActiveBrand[] = (brandData as unknown as Brand[]).map(b => ({
          ...b,
          recentReviewCount: brandCounts[b.id] || 0,
        }))
        activeBrands.sort((a, b) => b.recentReviewCount - a.recentReviewCount)
        setBrands(activeBrands)
      }

      setLoading(false)
    }
    load()
  }, [niche, followerBand])

  if (loading) return null
  if (brands.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center">
        <TrendingUp size={24} className="mx-auto text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">
          Not enough collab data in your niche yet. The more creators join, the better this gets.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-foreground">
          Brands doing collabs in {niche[0]} right now
        </h2>
        <Link href="/brands" className="text-sm text-primary hover:text-primary-hover flex items-center gap-1">
          See all <ArrowRight size={14} />
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            href={`/brands/${brand.slug}`}
            className="rounded-xl border border-border bg-card p-4 hover:shadow-md transition-shadow"
          >
            <h3 className="font-medium text-foreground text-sm mb-1">{brand.name}</h3>
            <div className="flex items-center gap-2 mb-2">
              <StarRating value={brand.avg_overall ?? 0} readonly size="sm" />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{brand.total_reviews} reviews</span>
              <Badge variant="outline" className="text-xs">{brand.recentReviewCount} recent</Badge>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
