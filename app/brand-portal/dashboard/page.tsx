import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BrandScoreBar } from '@/components/BrandScoreBar'
import { Badge } from '@/components/ui/Badge'
import { RATING_DIMENSIONS } from '@/types/database'
import type { Brand } from '@/types/database'
import { MessageSquare, Star, TrendingUp, ArrowUpCircle, ExternalLink, BadgeCheck } from 'lucide-react'
import Link from 'next/link'
import { SwitchToCreatorBanner } from '@/components/RoleSwitcher'

export default async function BrandDashboardPage() {
  const supabase = await createClient()
  const isPlaceholder = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder')

  if (isPlaceholder) {
    return <div className="text-center py-16 text-muted-foreground">Connect Supabase to see your brand data.</div>
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: brand } = await supabase
    .from('brands')
    .select('id, name, slug, category, avg_pay_timeline, avg_creative_freedom, avg_brief_clarity, avg_communication, avg_overall, total_reviews, would_work_again_pct, is_red_flagged, is_claimed, is_improving, improvement_score, is_verified_responsive, view_count, description, contact_email')
    .eq('claimed_by', user.id)
    .single()

  if (!brand) {
    return (
      <div className="text-center py-16">
        <h2 className="text-lg font-semibold text-foreground mb-2">No brand claimed</h2>
        <p className="text-muted-foreground mb-4">Claim your brand to access the dashboard.</p>
        <Link href="/brand-portal/claim" className="text-primary hover:underline">Claim your brand</Link>
      </div>
    )
  }

  const b = brand as unknown as Brand & { is_improving?: boolean; improvement_score?: number; is_verified_responsive?: boolean; view_count?: number }
  const ratingKeys = ['avg_pay_timeline', 'avg_creative_freedom', 'avg_brief_clarity', 'avg_communication', 'avg_overall'] as const

  // Count responses
  const { count: responseCount } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true })
    .eq('brand_id', b.id)
    .eq('is_removed', false)
    .not('brand_response', 'is', null)

  const responseRate = b.total_reviews > 0 ? Math.round(((responseCount ?? 0) / b.total_reviews) * 100) : 0

  // Auto-generated tags
  const tags: string[] = []
  if (b.avg_pay_timeline && b.avg_pay_timeline >= 4) tags.push('Pays on time')
  if (b.avg_pay_timeline && b.avg_pay_timeline <= 2) tags.push('Late payments')
  if (b.avg_creative_freedom && b.avg_creative_freedom >= 4) tags.push('Creative freedom')
  if (b.avg_creative_freedom && b.avg_creative_freedom <= 2) tags.push('Rigid briefs')
  if (b.avg_communication && b.avg_communication >= 4) tags.push('Great comms')
  if (b.avg_communication && b.avg_communication <= 2) tags.push('Poor comms')

  function scoreColor(score: number | null) {
    if (!score) return 'text-muted-foreground'
    if (score >= 4) return 'text-primary'
    if (score >= 3) return 'text-secondary-dark'
    return 'text-red-flag'
  }

  return (
    <div className="max-w-4xl animate-fade-up">
      {/* Header — public-profile link up top: brands care how they look publicly */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{b.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            {b.category && <span className="text-sm text-muted-foreground">{b.category}</span>}
            {b.is_improving && <Badge variant="success" className="gap-1"><ArrowUpCircle size={12} /> Improving</Badge>}
            {b.is_red_flagged && <Badge variant="destructive">Red Flagged</Badge>}
          </div>
        </div>
        <a
          href={`/brands/${b.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary hover:underline mt-1"
        >
          View public profile <ExternalLink size={14} />
        </a>
      </div>

      {/* Overview — Overall Score is the hero; the rest are secondary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="col-span-2 lg:row-span-2 glass-subtle p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Overall Score</p>
            <Star size={18} className="fill-amber-400 text-amber-400" />
          </div>
          <p className={`text-5xl font-bold tracking-tight ${scoreColor(b.avg_overall)}`}>
            {b.avg_overall?.toFixed(1) ?? '–'}
            <span className="text-lg font-normal text-muted-foreground"> /5</span>
          </p>
          <p className="text-xs text-muted-foreground">
            Across {b.total_reviews} approved review{b.total_reviews !== 1 ? 's' : ''} from verified creators
          </p>
        </div>

        <div className="glass-subtle p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total Reviews</p>
          <p className="text-2xl font-bold text-foreground mt-1">{b.total_reviews}</p>
        </div>

        <div className="glass-subtle p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Profile Views</p>
          <p className="text-2xl font-bold text-foreground mt-1">{(b.view_count ?? 0).toLocaleString('en-IN')}</p>
        </div>

        <div className="glass-subtle p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Would Work Again</p>
          <p className="text-2xl font-bold text-foreground mt-1">{b.would_work_again_pct?.toFixed(0) ?? '–'}%</p>
        </div>

        {/* Response Rate — framed as a path to the badge, not a shame stat */}
        <div className="glass-subtle p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Response Rate</p>
          <p className="text-2xl font-bold text-foreground mt-1">{responseRate}%</p>
          {b.is_verified_responsive ? (
            <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-primary">
              <BadgeCheck size={12} /> Verified &amp; Responsive
            </p>
          ) : (
            <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
              Respond to reviews to earn the <span className="font-medium text-primary">Verified &amp; Responsive</span> badge
            </p>
          )}
        </div>
      </div>

      {/* Improvement card */}
      {b.is_improving && (
        <div className="rounded-2xl bg-primary-tint p-5 mb-8 flex items-start gap-3">
          <TrendingUp size={20} className="text-primary mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-foreground">Your scores are improving</p>
            <p className="text-xs text-muted-foreground">
              Recent reviews{typeof b.improvement_score === 'number' && b.improvement_score > 0 ? ` average +${Number(b.improvement_score).toFixed(1)}` : ' show better ratings'} vs earlier ones. Keep it up.
            </p>
          </div>
        </div>
      )}

      {/* Score breakdown */}
      <div className="glass-subtle p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">Score Breakdown</h2>
        <div className="space-y-3">
          {RATING_DIMENSIONS.map((dim, i) => (
            <BrandScoreBar key={dim.key} label={dim.label} score={b[ratingKeys[i]]} />
          ))}
        </div>
      </div>

      {/* Common themes */}
      {tags.length > 0 && (
        <div className="glass-subtle p-6 mb-8">
          <h2 className="text-lg font-semibold mb-3">What creators are saying</h2>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge key={tag} variant={tag.includes('Late') || tag.includes('Rigid') || tag.includes('Poor') ? 'destructive' : 'success'}>
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/brand-portal/reviews" className="glass-subtle block p-5 transition-shadow duration-200">
          <MessageSquare size={20} className="text-primary mb-2" />
          <h3 className="font-semibold text-foreground">View & Respond to Reviews</h3>
          <p className="text-xs text-muted-foreground mt-1">See all reviews and reply publicly</p>
        </Link>
        <Link href="/brand-portal/analytics" className="glass-subtle block p-5 transition-shadow duration-200">
          <TrendingUp size={20} className="text-primary mb-2" />
          <h3 className="font-semibold text-foreground">Analytics</h3>
          <p className="text-xs text-muted-foreground mt-1">Score trends, review breakdown, insights</p>
        </Link>
      </div>

      {/* Creator dashboard switcher - only renders for dual-access users */}
      <div className="mt-8">
        <SwitchToCreatorBanner />
      </div>
    </div>
  )
}
