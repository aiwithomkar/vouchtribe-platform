import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { PenSquare, Search, MessageSquare, BarChart3, Bookmark, Star, Lock, Eye, ThumbsUp, Flag, ArrowRight, ChevronRight, Users, Shield, Check, TrendingUp } from 'lucide-react'
import { StarRating } from '@/components/StarRating'
import type { LucideIcon } from 'lucide-react'
import { CelebrationBanner } from '@/components/CelebrationBanner'
import { CountUp } from '@/components/CountUp'
import { ProBadge } from '@/components/UpgradeGate'
import { Badge } from '@/components/ui/Badge'
import { SwitchToBrandBanner } from '@/components/RoleSwitcher'
import { DEFAULT_PLATFORM_SETTINGS, type PlatformSettings } from '@/lib/platform-settings'
import { DEFAULT_FREEMIUM_SETTINGS, canCreatorAccess, type FreemiumSettings } from '@/lib/freemium-settings'
import { defaultDashboardContent, type DashboardContent } from '@/lib/content'

type DashboardReview = {
  id: string
  created_at: string
  brandName: string
  brandSlug: string
  brandLogoUrl: string | null
  category: string | null
  collab_platform: string | null
  collab_type: string | null
  collab_month: number | null
  collab_year: number | null
  experience_summary: string | null
  rating_overall: number
  rating_pay_timeline: number
  rating_creative_freedom: number
  rating_brief_clarity: number
  rating_communication: number
}

// Compact relative date for the anonymized community-reviews card.
function relativeDate(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)
  if (days < 1) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 7) return `${days}d ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return `${Math.floor(days / 365)}y ago`
}

function titleCase(value: string | null): string | null {
  if (!value) return null
  return value
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function platformLabel(value: string | null): string | null {
  if (value === 'both') return 'Instagram + YouTube'
  return titleCase(value)
}

function reviewMonthLabel(month: number | null, year: number | null): string | null {
  if (!month || !year) return null
  return `${new Date(year, month - 1).toLocaleDateString('en-IN', { month: 'short' })} ${year}`
}

function brandInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'B'
}

// Merge a site_content JSONB value over typed defaults — mirrors lib/content-loader
// loadContent() EXACTLY (skip empty-string/null/undefined overrides). Inlined here
// (not imported) so the four settings reads collapse to ONE .in() query without
// touching lib/*. See the combined fetch in the component.
function mergeContent<T>(defaults: T, value: unknown): T {
  if (value && typeof value === 'object') {
    const merged = { ...defaults } as Record<string, unknown>
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== '' && v !== null && v !== undefined) merged[k] = v
    }
    return merged as T
  }
  return defaults
}

// One impact number (big, count-up). CountUp self-handles prefers-reduced-motion.
function ImpactStat({ icon: Icon, value, label }: { icon: LucideIcon; value: number; label: string }) {
  return (
    <div className="journal-card rounded-2xl p-4">
      <div className="journal-icon h-10 w-10 mb-3">
        <Icon size={18} />
      </div>
      <p className="journal-heading text-3xl leading-none">
        <CountUp end={value} />
      </p>
      <p className="mt-2 text-xs leading-snug text-stone-500">{label}</p>
    </div>
  )
}

function WriteReviewIllustration() {
  return (
    <div className="relative hidden min-h-52 items-center justify-center md:flex">
      <div className="absolute h-44 w-40 rotate-[-8deg] rounded-full bg-white/8" />
      <svg aria-hidden className="absolute right-7 top-8 h-28 w-28 text-[#d8c99d]/70" viewBox="0 0 120 120" fill="none">
        <path d="M63 92c-5-29 1-52 18-70" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M64 76c17-5 27-16 30-34-18 4-28 15-30 34Z" stroke="currentColor" strokeWidth="2.4" />
        <path d="M57 69c-16-8-24-21-24-38 16 7 24 20 24 38Z" stroke="currentColor" strokeWidth="2.4" />
        <path d="M61 90c19-7 31-21 35-43-21 5-33 19-35 43Z" stroke="currentColor" strokeWidth="2.4" />
        <path d="M55 86c-19-5-31-17-37-36 20 3 32 16 37 36Z" stroke="currentColor" strokeWidth="2.4" />
      </svg>
      <span aria-hidden className="journal-scribble right-0 top-6 text-3xl text-[#d8c99d]/80">⌁</span>
    </div>
  )
}

function FullAccessWriteReviewCard({ creatorHandle, cms }: { creatorHandle: string; cms: DashboardContent }) {
  return (
    <Link
      href="/reviews/new"
      data-tour-step="write-review"
      className="journal-cta group relative block overflow-hidden rounded-[24px] p-6 md:p-8"
    >
      <div className="grid gap-8 md:grid-cols-[1fr_260px]">
        <div className="relative z-10">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-white md:h-20 md:w-20">
            <PenSquare size={32} strokeWidth={1.75} />
          </div>
          <p className="text-sm font-medium text-white/80">Hey, @{creatorHandle}</p>
          <h2 className="journal-heading mt-3 text-4xl leading-[1.02] text-white md:text-5xl">
            {cms.write_review_title}
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-white/78">
            Share your experience. Help another creator.
          </p>
          <span className="mt-8 inline-flex min-h-12 w-full max-w-sm items-center justify-between rounded-full bg-[#fffaf0] px-6 text-base font-bold text-primary shadow-[0_16px_30px_-22px_rgba(0,0,0,0.45)] transition-transform group-hover:-translate-y-0.5 md:min-h-14">
            Start review
            <ArrowRight size={22} className="transition-transform group-hover:translate-x-1" />
          </span>
        </div>
        <WriteReviewIllustration />
      </div>
    </Link>
  )
}

function BrandLogoMark({ name, logoUrl }: { name: string; logoUrl: string | null }) {
  return (
    <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-stone-200 bg-white shadow-[0_8px_22px_-20px_rgba(37,48,34,0.45)] md:h-24 md:w-24">
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- Brand logo hosts are dynamic, so next/image remotePatterns would be brittle here.
        <img src={logoUrl} alt={`${name} logo`} className="h-full w-full object-contain p-3" />
      ) : (
        <span className="px-2 text-center text-lg font-black leading-none text-stone-900">{brandInitials(name)}</span>
      )}
    </div>
  )
}

function ReviewRatingMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="min-w-0">
      <p className="mb-2 text-xs font-medium text-stone-500">{label}</p>
      <StarRating value={value} readonly size="sm" tone="forest" />
    </div>
  )
}

function CommunityReviewRow({ review }: { review: DashboardReview }) {
  const chips = [
    review.category,
    platformLabel(review.collab_platform),
    reviewMonthLabel(review.collab_month, review.collab_year),
  ].filter(Boolean) as string[]

  return (
    <Link href={review.brandSlug ? `/brands/${review.brandSlug}` : '/brands'} className="block py-7 first:pt-0 last:pb-0 group">
      <div className="grid grid-cols-[72px_1fr] gap-4 md:grid-cols-[112px_1fr] md:gap-5">
        <BrandLogoMark name={review.brandName} logoUrl={review.brandLogoUrl} />

        <div className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-3">
              <h4 className="journal-heading text-xl leading-tight group-hover:text-primary md:text-2xl">{review.brandName}</h4>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/6 px-3 py-1 text-xs font-medium text-primary md:text-sm">
                <Shield size={16} strokeWidth={1.8} />
                Verified Creator
              </span>
            </div>
            <span className="text-sm font-medium text-stone-400">{relativeDate(review.created_at)}</span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {review.collab_type && (
              <span className="rounded-full bg-primary/8 px-3 py-1 text-xs font-medium text-primary">{titleCase(review.collab_type)}</span>
            )}
            {chips.map((chip) => (
              <span key={chip} className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">{chip}</span>
            ))}
          </div>

          <div className="mt-6 grid gap-x-4 gap-y-4 sm:grid-cols-2 xl:grid-cols-5">
            <ReviewRatingMetric label="Pay Timeline" value={review.rating_pay_timeline} />
            <ReviewRatingMetric label="Creative Freedom" value={review.rating_creative_freedom} />
            <ReviewRatingMetric label="Brief Clarity" value={review.rating_brief_clarity} />
            <ReviewRatingMetric label="Communication" value={review.rating_communication} />
            <ReviewRatingMetric label="Overall Experience" value={review.rating_overall} />
          </div>
        </div>
      </div>
    </Link>
  )
}

function RecentCommunityReviews({ reviews }: { reviews: DashboardReview[] }) {
  if (reviews.length === 0) return null

  return (
    <section className="journal-paper overflow-hidden rounded-[24px] p-5 md:p-7 animate-fade-up" style={{ animationDelay: '140ms' }}>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200/70 pb-5">
        <h3 className="journal-heading text-2xl md:text-3xl">Recent community reviews</h3>
        <span className="inline-flex min-h-11 items-center gap-3 rounded-2xl border border-stone-200 bg-white/70 px-4 text-sm font-semibold text-stone-700">
          Most recent
          <ChevronRight size={16} className="rotate-90 text-stone-500" />
        </span>
      </div>

      <div className="divide-y divide-stone-200/70">
        {reviews.map((review) => (
          <CommunityReviewRow key={review.id} review={review} />
        ))}
      </div>

      <Link href="/brands" className="mt-2 flex min-h-14 items-center justify-center gap-2 border-t border-stone-200/70 pt-4 text-sm font-semibold text-primary hover:underline">
        View all reviews
        <ChevronRight size={17} />
      </Link>
    </section>
  )
}

function LockedPreviewRow({ icon: Icon, title, type, tone = 'green' }: {
  icon: LucideIcon
  title: string
  type: 'impact' | 'reviews' | 'benchmarks'
  tone?: 'green' | 'amber' | 'rose'
}) {
  const toneClass = tone === 'amber' ? 'journal-icon-amber' : tone === 'rose' ? 'journal-icon-rose' : ''

  return (
    <div className="journal-card flex items-center gap-4 overflow-hidden rounded-2xl p-4 md:gap-5 md:p-5">
      <div className={`journal-icon h-14 w-14 shrink-0 rounded-full md:h-16 md:w-16 ${toneClass}`}>
        <Icon size={26} strokeWidth={1.8} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="journal-heading text-lg leading-tight md:text-xl">{title}</p>

        {type === 'impact' && (
          <div className="mt-4 grid grid-cols-2 gap-3 blur-sm sm:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-8 w-8 rounded-full bg-stone-200/80" />
                <div className="h-2.5 w-12 rounded-full bg-stone-200/80" />
                <div className="h-2 w-16 rounded-full bg-stone-100" />
              </div>
            ))}
          </div>
        )}

        {type === 'reviews' && (
          <div className="mt-4 grid grid-cols-1 gap-3 blur-sm sm:grid-cols-[1fr_auto] sm:gap-4">
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`h-4 w-4 rounded-full ${i === 0 ? 'bg-rose-100' : i === 1 ? 'bg-green-100' : 'bg-amber-100'}`} />
                  <div className="h-2.5 w-28 rounded-full bg-stone-200/80 sm:w-36" />
                </div>
              ))}
            </div>
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex gap-1">
                  {Array.from({ length: 5 }, (_, starIndex) => (
                    <Star key={starIndex} size={14} className={starIndex < 4 ? 'fill-amber-300 text-amber-300' : 'fill-stone-100 text-stone-100'} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {type === 'benchmarks' && (
          <div className="mt-4 flex items-end gap-4 blur-sm">
            <div className="space-y-2">
              <div className="h-2.5 w-20 rounded-full bg-stone-200/80" />
              <div className="h-2.5 w-14 rounded-full bg-stone-100" />
            </div>
            <div className="flex h-16 items-end gap-2">
              {[28, 42, 58, 34, 48, 64].map((height, i) => (
                <div key={i} className="w-5 rounded-t-md bg-stone-200/80" style={{ height }} />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="journal-icon h-12 w-12 shrink-0 rounded-full md:h-14 md:w-14">
        <Lock size={21} strokeWidth={1.8} />
      </div>
    </div>
  )
}

function ReviewProgressStep({ index, done, isLast }: { index: number; done: boolean; isLast: boolean }) {
  return (
    <div className="flex min-w-0 flex-1 items-start">
      <div className="flex min-w-[74px] flex-col items-center gap-2">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm transition-colors ${
            done
              ? 'border-primary bg-primary text-white shadow-[0_10px_22px_-16px_rgba(31,79,53,0.8)]'
              : 'border-stone-300 bg-white text-stone-300'
          }`}
          aria-label={done ? `Review ${index} submitted` : `Review ${index} locked`}
        >
          {done ? <Check size={22} strokeWidth={2.4} /> : null}
        </span>
        <span className={`text-center text-xs font-medium leading-snug ${done ? 'text-primary' : 'text-stone-400'}`}>
          Review {index}<br />
          {done ? 'Submitted' : 'Locked'}
        </span>
      </div>
      {!isLast && (
        <div className="mt-5 h-px min-w-10 flex-1 border-t border-dashed border-stone-300">
          <div className={`h-px border-t ${done ? 'border-primary' : 'border-transparent'}`} />
        </div>
      )}
    </div>
  )
}

function NewMemberUnlockDashboard({
  creatorHandle,
  timeGreeting,
  reviewsDone,
  reviewsRequired,
  isFoundingMember,
  cms,
}: {
  creatorHandle: string
  timeGreeting: string
  reviewsDone: number
  reviewsRequired: number
  isFoundingMember: boolean
  cms: DashboardContent
}) {
  const submittedLabel = reviewsDone === 1 ? 'review submitted' : 'reviews submitted'
  const reviewsRemaining = Math.max(0, reviewsRequired - reviewsDone)

  return (
    <div className="space-y-7">
      <section className="animate-fade-up">
        <div className="relative inline-block pr-14">
          <h1 className="journal-heading text-4xl leading-[1.05] md:text-5xl">
            {timeGreeting}, @{creatorHandle}
          </h1>
          <span aria-hidden className="absolute -right-1 top-2 hidden h-12 w-12 text-[#e9795f] md:block">
            <span className="absolute left-5 top-0 h-7 w-[3px] rotate-[16deg] rounded-full bg-current" />
            <span className="absolute left-9 top-4 h-6 w-[3px] rotate-[62deg] rounded-full bg-current" />
            <span className="absolute left-5 top-8 h-6 w-[3px] rotate-[82deg] rounded-full bg-current" />
          </span>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-xl border border-primary/10 bg-primary/5 px-4 py-2 text-sm font-bold text-primary">
            <Shield size={18} strokeWidth={1.8} />
            Verified Creator
          </span>
          {isFoundingMember && (
            <Badge variant="warning" className="gap-1 text-[10px]"><Star size={10} /> {cms.founding_member_badge}</Badge>
          )}
        </div>
      </section>

      <section className="journal-paper overflow-hidden rounded-[28px] p-5 md:p-8 lg:p-10 animate-fade-up" style={{ animationDelay: '70ms' }}>
        <div className="grid gap-8 lg:grid-cols-[1.45fr_1fr] lg:gap-10">
          <div className="grid gap-6 md:grid-cols-[140px_1fr] md:gap-8">
            <div className="journal-icon h-24 w-24 rounded-full md:h-28 md:w-28">
              <Lock size={50} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <h2 className="journal-heading text-3xl leading-tight md:text-4xl">Unlock creator access</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-stone-600 md:text-base">
                Submit {reviewsRequired} trusted reviews to unlock brand insights, benchmarks, and community signals.
              </p>

              <p className="mt-7 text-base font-semibold text-stone-700">
                <span className="text-primary">{reviewsDone}</span> of {reviewsRequired} {submittedLabel}
              </p>

              <div className="mt-5 flex w-full items-start">
                {Array.from({ length: reviewsRequired }, (_, i) => (
                  <ReviewProgressStep
                    key={i}
                    index={i + 1}
                    done={i < reviewsDone}
                    isLast={i === reviewsRequired - 1}
                  />
                ))}
              </div>

              <Link
                href="/reviews/new"
                data-tour-step="write-review"
                className="journal-cta group mt-8 flex min-h-14 w-full max-w-xl items-center justify-between rounded-2xl px-5 text-base font-bold transition-transform duration-150 hover:-translate-y-0.5 md:px-7"
              >
                <span className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-primary">
                    <PenSquare size={22} strokeWidth={1.9} />
                  </span>
                  Write next review
                </span>
                <ArrowRight size={28} className="transition-transform group-hover:translate-x-1" />
              </Link>

              <p className="mt-5 flex items-center gap-2 text-sm text-stone-500">
                <Lock size={16} strokeWidth={1.8} />
                Your identity is never shown on public reviews.
              </p>
            </div>
          </div>

          <aside className="border-t border-stone-200/80 pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <h3 className="journal-heading text-2xl md:text-3xl">Full access preview</h3>
            <p className="mt-2 text-sm leading-6 text-stone-500">Here&apos;s what you&apos;ll unlock with full access.</p>

            <div className="mt-6 space-y-4">
              <LockedPreviewRow icon={TrendingUp} title="Your impact" type="impact" />
              <LockedPreviewRow icon={MessageSquare} title="Recent community reviews" type="reviews" />
              <LockedPreviewRow icon={BarChart3} title={cms.rate_benchmarks_title} type="benchmarks" tone="amber" />

              <div className="journal-card flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-stone-700">
                <Lock size={18} strokeWidth={1.8} />
                <span>Unlock full access with {reviewsRemaining} more trusted review{reviewsRemaining === 1 ? '' : 's'}.</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <SwitchToBrandBanner variant="journal" />
    </div>
  )
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Profile gates first — role decides which branch (and which reads) run next.
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, created_at, instagram_handle, platform, niche, follower_band, city, role, review_count, is_founding_member, is_active, is_dm_verified')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')
  if (profile.role === 'admin') redirect('/admin/applications')

  const isFullMember = profile.role === 'full_member'

  // Single combined read for the dashboard/settings site_content keys.
  // Resilient: any failure yields [] → every key falls back to its default.
  const CONTENT_KEYS = ['platform_settings', 'freemium_settings', 'dashboard']
  const loadContentRows = async (): Promise<{ key: string; value: unknown }[]> => {
    try {
      const { data } = await supabase.from('site_content').select('key, value').in('key', CONTENT_KEYS)
      return (data ?? []) as { key: string; value: unknown }[]
    } catch { return [] }
  }

  // Branch-specific independent reads run IN PARALLEL with the settings read.
  let contentRows: { key: string; value: unknown }[] = []
  let viewSum = 0
  let helpfulVotes = 0
  let flaggedCount = 0
  let recentReviews: DashboardReview[] = []

  if (isFullMember) {
    const adminClient = createAdminClient()
    const [rows, myReviewsRes, recentRes] = await Promise.all([
      loadContentRows(),
      // Widened from the old view_count-only path: brand_id (view/flag rollup) +
      // upvote_count (helpful-votes sum) — folds two impact stats into one query.
      supabase.from('reviews').select('brand_id, upvote_count').eq('reviewer_id', user.id).eq('is_removed', false),
      adminClient.from('public_reviews')
        .select('id, created_at, rating_overall, rating_pay_timeline, rating_creative_freedom, rating_brief_clarity, rating_communication, experience_summary, collab_platform, collab_type, collab_month, collab_year, brand:brands(name, slug, category, logo_url)')
        .order('created_at', { ascending: false })
        .limit(4),
    ])
    contentRows = rows
    const myReviews = (myReviewsRes.data ?? []) as { brand_id: string | null; upvote_count: number | null }[]
    helpfulVotes = myReviews.reduce((s, r) => s + (r.upvote_count ?? 0), 0)
    const brandIds = [...new Set(myReviews.map((r) => r.brand_id).filter(Boolean))] as string[]
    if (brandIds.length > 0) {
      // Widened: view_count (existing) + is_red_flagged (new) — same single query.
      const { data: brandRows } = await adminClient.from('brands').select('view_count, is_red_flagged').in('id', brandIds)
      viewSum = (brandRows ?? []).reduce((s, b) => s + (b.view_count ?? 0), 0)
      flaggedCount = (brandRows ?? []).filter((b) => b.is_red_flagged).length
    }
    recentReviews = (recentRes.data ?? []).map((r: Record<string, unknown>) => {
      const brand = Array.isArray(r.brand) ? r.brand[0] : r.brand
      const b = brand as { name?: string; slug?: string; category?: string | null; logo_url?: string | null } | null
      return {
        id: r.id as string,
        created_at: r.created_at as string,
        rating_overall: r.rating_overall as number,
        rating_pay_timeline: r.rating_pay_timeline as number,
        rating_creative_freedom: r.rating_creative_freedom as number,
        rating_brief_clarity: r.rating_brief_clarity as number,
        rating_communication: r.rating_communication as number,
        collab_platform: (r.collab_platform as string | null) ?? null,
        collab_type: (r.collab_type as string | null) ?? null,
        collab_month: (r.collab_month as number | null) ?? null,
        collab_year: (r.collab_year as number | null) ?? null,
        experience_summary: (r.experience_summary as string) ?? null,
        brandName: b?.name ?? 'Brand',
        brandSlug: b?.slug ?? '',
        brandLogoUrl: b?.logo_url ?? null,
        category: b?.category ?? null,
      }
    })
  } else {
    const rows = await loadContentRows()
    contentRows = rows
  }

  // Resolve settings from the single combined read (defaults if a key is missing).
  const byKey: Record<string, unknown> = {}
  for (const row of contentRows) byKey[row.key] = row.value

  const pv = byKey['platform_settings']
  const platformSettings: PlatformSettings = pv && typeof pv === 'object'
    ? { ...DEFAULT_PLATFORM_SETTINGS, ...(pv as Partial<PlatformSettings>) }
    : { ...DEFAULT_PLATFORM_SETTINGS }

  const fv = byKey['freemium_settings'] as Partial<FreemiumSettings> | undefined
  const freemiumSettings: FreemiumSettings = fv && typeof fv === 'object'
    ? {
        ...DEFAULT_FREEMIUM_SETTINGS,
        ...fv,
        brand_free_features: { ...DEFAULT_FREEMIUM_SETTINGS.brand_free_features, ...(fv.brand_free_features ?? {}) },
        creator_free_features: { ...DEFAULT_FREEMIUM_SETTINGS.creator_free_features, ...(fv.creator_free_features ?? {}) },
      }
    : { ...DEFAULT_FREEMIUM_SETTINGS }

  const cms = mergeContent(defaultDashboardContent, byKey['dashboard'])

  const isFoundingMember = profile.is_founding_member ?? false
  const reviewsRequired = platformSettings.reviews_for_full_access
  const reviewsDone = Math.min(profile.review_count, reviewsRequired)

  // Time-based greeting
  const hour = new Date().getHours()
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const creatorHandle = profile.instagram_handle || 'creator'

  if (!isFullMember) {
    return (
      <NewMemberUnlockDashboard
        creatorHandle={creatorHandle}
        timeGreeting={timeGreeting}
        reviewsDone={reviewsDone}
        reviewsRequired={reviewsRequired}
        isFoundingMember={isFoundingMember}
        cms={cms}
      />
    )
  }

  return (
    <div className="space-y-7">
      <CelebrationBanner title={cms.celebration_title} subtitle={cms.celebration_subtitle} />
      <SwitchToBrandBanner variant="journal" />

      {/* ── Greeting ────────────────────────────────────────── */}
      <div className="animate-fade-up">
        <h1 className="journal-heading text-3xl md:text-4xl">Hey, @{creatorHandle}</h1>
        <div className="mt-3 flex items-center gap-3 flex-wrap">
          <span className="inline-block rounded-full border border-primary/15 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
            Your voice builds safer spaces for all creators.
          </span>
          {profile.is_founding_member && (
            <Badge variant="warning" className="gap-1 text-[10px]"><Star size={10} /> {cms.founding_member_badge}</Badge>
          )}
        </div>
      </div>

      <div className="dashboard-bento">
        {/* ══════════ LEFT COLUMN — Hero + Reviews ══════════ */}
        <div className="space-y-5">
          <FullAccessWriteReviewCard creatorHandle={creatorHandle} cms={cms} />
          <RecentCommunityReviews reviews={recentReviews} />
        </div>

        {/* ══════════ RIGHT COLUMN — Impact + Shortcuts ══════════ */}
        <div className="space-y-5">
          {/* Your impact */}
          <div className="journal-paper rounded-[20px] p-5 animate-fade-up" style={{ animationDelay: '80ms' }}>
            <h2 className="journal-heading text-xl mb-5">Your impact</h2>
            <div className="grid grid-cols-2 gap-4">
              <ImpactStat icon={PenSquare} value={profile.review_count} label="Reviews published" />
              <ImpactStat icon={ThumbsUp} value={helpfulVotes} label="Helpful votes" />
              <ImpactStat icon={Eye} value={viewSum} label="Views on brands" />
              <ImpactStat icon={Flag} value={flaggedCount} label="Brands flagged" />
            </div>
          </div>

          {/* Creator shortcuts */}
          <div className="journal-paper rounded-[20px] p-5 animate-fade-up" style={{ animationDelay: '140ms' }}>
            <h2 className="journal-heading text-xl mb-4">Creator shortcuts</h2>
            <div className="divide-y divide-stone-200/60">
              <Link href="/my-reviews" className="flex items-center gap-3.5 py-3.5 first:pt-0 group">
                <div className="journal-icon journal-icon-amber h-10 w-10"><MessageSquare size={16} /></div>
                <span className="flex-1 text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{cms.my_reviews_title}</span>
                <ChevronRight size={16} className="text-stone-300 shrink-0" />
              </Link>
              <Link href="/brands" className="flex items-center gap-3.5 py-3.5 group">
                <div className="journal-icon h-10 w-10"><Search size={16} /></div>
                <span className="flex-1 text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{cms.browse_brands_title}</span>
                <ChevronRight size={16} className="text-stone-300 shrink-0" />
              </Link>
              <Link href="/saved" className="flex items-center gap-3.5 py-3.5 group">
                <div className="journal-icon h-10 w-10"><Bookmark size={16} /></div>
                <span className="flex-1 text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{cms.saved_brands_title}</span>
                <ChevronRight size={16} className="text-stone-300 shrink-0" />
              </Link>
              <Link href="/benchmarks" className="flex items-center gap-3.5 py-3.5 group">
                <div className="journal-icon h-10 w-10"><BarChart3 size={16} /></div>
                <div className="flex-1 flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{cms.rate_benchmarks_title}</span>
                  {!canCreatorAccess('rate_benchmarks', freemiumSettings, isFoundingMember) && <ProBadge />}
                </div>
                <ChevronRight size={16} className="text-stone-300 shrink-0" />
              </Link>
              <Link href="/collab-discovery" className="flex items-center gap-3.5 py-3.5 last:pb-0 group">
                <div className="journal-icon journal-icon-rose h-10 w-10"><Users size={16} /></div>
                <div className="flex-1 flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{cms.active_collabs_title}</span>
                  {!canCreatorAccess('collab_discovery', freemiumSettings, isFoundingMember) && <ProBadge />}
                </div>
                <ChevronRight size={16} className="text-stone-300 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
