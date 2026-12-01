import { createClient } from '@/lib/supabase/server'
import { BenchmarkFilters } from '@/components/BenchmarkFilters'
import { BackLink } from "@/components/BackLink"
import { UpgradeGate } from '@/components/UpgradeGate'
import { RateBenchmarkViewTracker } from '@/components/AnalyticsTracker'
import { loadFreemiumSettings, canCreatorAccess } from '@/lib/freemium-settings'
import { TrendingUp, Info } from 'lucide-react'

interface BenchmarkRow {
  niche: string
  follower_band: string
  deliverable: string
  rate_band: string
  count: number
}

export default async function BenchmarksPage() {
  const supabase = await createClient()
  const freemiumSettings = await loadFreemiumSettings()

  // Check user's founding member status for freemium bypass
  const { data: { user } } = await supabase.auth.getUser()
  let isFoundingMember = false
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('is_founding_member').eq('id', user.id).single()
    isFoundingMember = profile?.is_founding_member ?? false
  }

  const locked = !canCreatorAccess('rate_benchmarks', freemiumSettings, isFoundingMember)

  const { data: reviews } = await supabase
    .from('reviews')
    .select('reviewer_niche, reviewer_follower_band, deliverables, rate_band')
    .eq('is_removed', false)
    .eq('collab_type', 'paid')
    .eq('status', 'approved')

  const benchmarks = new Map<string, { rates: string[], count: number }>()

  reviews?.forEach((r) => {
    r.reviewer_niche.forEach((niche) => {
      r.deliverables?.forEach((del) => {
        const key = `${niche}|${r.reviewer_follower_band}|${del}`
        const existing = benchmarks.get(key) || { rates: [], count: 0 }
        existing.rates.push(r.rate_band)
        existing.count++
        benchmarks.set(key, existing)
      })
    })
  })

  // Only show benchmarks with 10+ data points
  const rows: BenchmarkRow[] = []
  benchmarks.forEach((val, key) => {
    if (val.count >= 10) {
      const [niche, band, deliverable] = key.split('|')
      const rateCounts = val.rates.reduce((acc: Record<string, number>, r: string) => {
        acc[r] = (acc[r] || 0) + 1
        return acc
      }, {})
      const topRate = Object.entries(rateCounts).sort((a, b) => b[1] - a[1])[0][0]
      rows.push({ niche, follower_band: band, deliverable, rate_band: topRate, count: val.count })
    }
  })

  return (
    <div>
      <RateBenchmarkViewTracker />
      <BackLink href="/dashboard" label="Back to dashboard" />
      <UpgradeGate locked={locked} feature="rate_benchmarks" message={freemiumSettings.creator_upgrade_message} ctaText={freemiumSettings.creator_upgrade_cta} ctaUrl={freemiumSettings.creator_upgrade_url} blurContent>
      {rows.length > 0 ? (
        <BenchmarkFilters rows={rows} />
      ) : (
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-2">What are creators like you charging?</h1>
          <p className="text-muted-foreground mb-8">Benchmarks from anonymous review data. Real numbers from real paid collabs.</p>
          <div className="text-center py-16">
            <TrendingUp size={48} className="mx-auto text-muted-foreground mb-4" />
            <h2 className="text-lg font-semibold text-foreground mb-2">Not enough data yet</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              We need more reviews to show meaningful benchmarks. Keep submitting reviews - every one helps!
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 rounded-lg bg-muted p-4 flex items-start gap-3">
        <Info size={16} className="text-muted-foreground mt-0.5 shrink-0" />
        <p className="text-xs text-muted-foreground">
          Based on self-reported data from verified creators. Paid collabs only.
          Minimum 10 data points required per segment to display.
        </p>
      </div>
      </UpgradeGate>
    </div>
  )
}
