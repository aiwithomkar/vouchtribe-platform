import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { BrandScoreBar } from '@/components/BrandScoreBar'
import { RedFlagBadge } from '@/components/RedFlagBadge'
import { BrandReviewsList } from '@/components/BrandReviewsList'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ShareButton } from '@/components/ShareButton'
import { BookmarkButton } from '@/components/BookmarkButton'
import { BrandViewTracker } from '@/components/AnalyticsTracker'
import { BackLink } from '@/components/BackLink'
import { SAFE_BRAND_COLUMNS, SAFE_REVIEW_COLUMNS } from '@/lib/safe-columns'
import { RATING_DIMENSIONS } from '@/types/database'
import type { Brand, Review } from '@/types/database'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { Shield, MessageSquare, ThumbsUp, Lock, TrendingUp } from 'lucide-react'
import { loadPlatformSettings } from '@/lib/platform-settings'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supabase = createAdminClient()
  const { data: brand } = await supabase
    .from('brands')
    .select('name, category, avg_overall, total_reviews, would_work_again_pct, is_red_flagged')
    .eq('slug', slug)
    .single()

  if (!brand) {
    return {
      title: 'Brand Not Found - VouchTribe',
      description: 'This brand does not exist on VouchTribe.',
    }
  }

  const hasReviews = (brand.total_reviews ?? 0) > 0
  const scoreText = hasReviews
    ? `${Number(brand.avg_overall).toFixed(1)}/5`
    : 'No reviews yet'

  const title = hasReviews
    ? `${brand.name} Creator Collab Reviews - ${scoreText} Rating | VouchTribe`
    : `${brand.name} Brand Collab Reviews - Be the First | VouchTribe`

  const baseDescription = hasReviews
    ? `${brand.name} rated ${scoreText} by ${brand.total_reviews} verified Indian creators. Real collab experiences - pay timelines, creative freedom & red flags. Apply to read reviews.`
    : `Be the first verified creator to review ${brand.name} on VouchTribe. Anonymous, invite-only. Help Indian creators make smarter collab decisions.`

  const redFlagNote = brand.is_red_flagged ? ' ⚠️ Flagged by community.' : ''
  const description = baseDescription + redFlagNote

  return {
    title,
    description,
    keywords: [
      brand.name,
      `${brand.name} creator reviews`,
      `${brand.name} influencer collab`,
      `${brand.name} brand deal`,
      `${brand.name} payment`,
      brand.category,
      'creator reviews India',
      'brand collaboration reviews',
      'influencer marketing India',
    ].filter(Boolean).join(', '),
    openGraph: {
      title: hasReviews
        ? `${brand.name} - ${scoreText} Rating | Creator Collab Reviews`
        : `${brand.name} - Add Your Creator Collab Review`,
      description,
      type: 'website',
      url: `https://vouchtribe.example.invalid/brands/${slug}`,
      siteName: 'VouchTribe',
      locale: 'en_IN',
    },
    twitter: {
      card: 'summary_large_image',
      title: hasReviews
        ? `${brand.name} Creator Reviews - ${scoreText}`
        : `Review ${brand.name} on VouchTribe`,
      description,
    },
    alternates: {
      canonical: `https://vouchtribe.example.invalid/brands/${slug}`,
    },
  }
}

export default async function BrandProfilePage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: brand } = await supabase
    .from('brands')
    .select(SAFE_BRAND_COLUMNS)
    .eq('slug', slug)
    .single()

  if (!brand) notFound()

  const b = brand as unknown as Brand
  const ratingKeys = ['avg_pay_timeline', 'avg_creative_freedom', 'avg_brief_clarity', 'avg_communication', 'avg_overall'] as const

  const platformSettings = await loadPlatformSettings()

  // Check if user is authenticated and has full access
  const { data: { user } } = await supabase.auth.getUser()
  let profile: { role: string } | null = null
  let reviews: Review[] = []

  if (user) {
    const { data: p } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    profile = p
  }

  const hasFullAccess = profile?.role === 'full_member' || profile?.role === 'admin'
  const isAdminUser = profile?.role === 'admin'
  const reviewCount = b.total_reviews ?? 0
  const isForceLocked = (b as unknown as { is_directory_locked?: boolean }).is_directory_locked && !isAdminUser

  if (!isAdminUser) {
    if (isForceLocked || !hasFullAccess) {
      redirect('/apply?reason=locked-brand')
    }
    if (hasFullAccess && reviewCount === 0) {
      redirect(`/reviews/new?brand=${b.slug}`)
    }
  }

  if (hasFullAccess) {
    const { data } = await supabase
      .from('reviews')
      .select(SAFE_REVIEW_COLUMNS)
      .eq('brand_id', b.id)
      .eq('is_removed', false)
      .eq('status', 'approved')
      .order('upvote_count', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(10)

    reviews = (data as unknown as Review[]) ?? []
  }

  // Rate benchmark for this brand (paid collabs only, 3+ reviews).
  //
  // Uses the admin (service-role) client because this aggregate runs for
  // anonymous visitors too (the benchmark is part of the public teaser).
  // The anon client returns empty here post-migration 0009 (RLS on reviews
  // table), which would silently render no benchmark - same RLS-as-zero
  // pattern that hit /founding-members. Selecting only `rate_band` means
  // no PII flows back even though we're using the privileged client.
  let benchmarkLine: string | null = null
  const adminClient = createAdminClient()
  const { data: paidReviews, error: paidErr } = await adminClient
    .from('reviews')
    .select('rate_band')
    .eq('brand_id', b.id)
    .eq('is_removed', false)
    .eq('status', 'approved')
    .eq('collab_type', 'paid')

  if (paidErr) {
    console.warn('[brand-profile] benchmark query failed:', paidErr.message)
  }

  if (paidReviews && paidReviews.length >= 3) {
    const rateCounts: Record<string, number> = {}
    paidReviews.forEach((r: { rate_band: string }) => {
      rateCounts[r.rate_band] = (rateCounts[r.rate_band] || 0) + 1
    })
    const topRate = Object.entries(rateCounts).sort((a, b) => b[1] - a[1])[0][0]
    const { RATE_BAND_LABELS: labels } = await import('@/types/database')
    benchmarkLine = `Creators typically earned ${labels[topRate as keyof typeof labels]} per deliverable with this brand`
  }

  // Generate tags from scores
  const tags: string[] = []
  if (b.avg_pay_timeline && b.avg_pay_timeline >= 4) tags.push('Pays on time')
  if (b.avg_pay_timeline && b.avg_pay_timeline <= 2) tags.push('Late payments')
  if (b.avg_creative_freedom && b.avg_creative_freedom >= 4) tags.push('Creative freedom')
  if (b.avg_creative_freedom && b.avg_creative_freedom <= 2) tags.push('Rigid briefs')
  if (b.avg_communication && b.avg_communication >= 4) tags.push('Great communication')
  if (b.avg_communication && b.avg_communication <= 2) tags.push('Poor communication')

  // JSON-LD structured data for Google rich snippets (star ratings in search results)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: b.name,
    url: b.website || `https://vouchtribe.example.invalid/brands/${b.slug}`,
    ...((b.total_reviews ?? 0) > 0 && b.avg_overall != null && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: Number(b.avg_overall).toFixed(1),
        bestRating: '5',
        worstRating: '1',
        ratingCount: b.total_reviews,
        reviewCount: b.total_reviews,
      },
    }),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Fires brand_viewed once on mount - tiny client component, no parent re-render. */}
      <BrandViewTracker name={b.name} slug={b.slug} />
      <div className="bg-atlas atlas-grain min-h-screen">
      <div className="atlas-glow">
      <div className="mx-auto max-w-4xl px-4 py-16 md:py-20">
      <BackLink href="/brands" label="Back to brands" />
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-serif-display text-5xl md:text-7xl text-stone-900">{b.name}</h1>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            {b.category && <Badge variant="outline">{b.category}</Badge>}
            {b.is_red_flagged && <RedFlagBadge />}
            {Boolean((b as unknown as Record<string, unknown>).is_improving) && <Badge variant="success">↑ Improving</Badge>}
            {b.is_verified_responsive && !(b as unknown as Record<string, unknown>).is_improving && <Badge variant="success">Verified & Responsive</Badge>}
            {Boolean((b as unknown as Record<string, unknown>).is_improving) && b.is_claimed && <Badge variant="success">Responded & Improved</Badge>}
          </div>
        </div>
        <div className="flex gap-2">
          <BookmarkButton brandId={b.id} />
          <ShareButton />
        </div>
      </div>

      {/* Brand description */}
      {Boolean((b as unknown as Record<string, unknown>).description) && (
        <p className="text-sm text-foreground-body leading-relaxed mb-6">{String((b as unknown as Record<string, unknown>).description)}</p>
      )}

      {/* Contact email */}
      {Boolean((b as unknown as Record<string, unknown>).contact_email) && (
        <p className="text-xs text-muted-foreground mb-6">Contact: {String((b as unknown as Record<string, unknown>).contact_email)}</p>
      )}

      {/* Improvement card */}
      {Boolean((b as unknown as Record<string, unknown>).is_improving) && (
        <div className="rounded-lg bg-primary-tint p-4 mb-6 flex items-start gap-3">
          <TrendingUp size={18} className="text-primary mt-0.5 shrink-0" />
          <p className="text-sm text-foreground">This brand&apos;s scores are improving - recent reviews show better ratings than earlier ones.</p>
        </div>
      )}

      {/* Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {tags.map((tag) => (
            <Badge
              key={tag}
              variant={tag.includes('Late') || tag.includes('Rigid') || tag.includes('Poor') ? 'destructive' : 'success'}
            >
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {/* Red flag warning */}
      {b.is_red_flagged && (
        <div className="rounded-lg bg-red-flag-bg p-4 mb-6 flex items-start gap-3">
          <RedFlagBadge showLabel={false} />
          <p className="text-sm text-red-flag">
            Multiple creators reported payment issues or communication problems with this brand.
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <MessageSquare size={20} className="mx-auto text-muted-foreground mb-1" />
          <p className="text-2xl font-bold">{b.total_reviews}</p>
          <p className="text-xs text-muted-foreground">Reviews</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <ThumbsUp size={20} className="mx-auto text-muted-foreground mb-1" />
          <p className="text-2xl font-bold">{b.would_work_again_pct?.toFixed(0) ?? '-'}%</p>
          <p className="text-xs text-muted-foreground">Would work again</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <TrendingUp size={20} className="mx-auto text-muted-foreground mb-1" />
          <p className="text-2xl font-bold">{b.avg_overall?.toFixed(1) ?? '-'}</p>
          <p className="text-xs text-muted-foreground">Overall Score</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <Shield size={20} className="mx-auto text-muted-foreground mb-1" />
          <p className="text-2xl font-bold">{b.is_claimed ? 'Claimed' : 'Unclaimed'}</p>
          <p className="text-xs text-muted-foreground">Profile Status</p>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="rounded-xl border border-border bg-card p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">Score Breakdown</h2>
        <div className="space-y-3">
          {RATING_DIMENSIONS.map((dim, i) => (
            <BrandScoreBar key={dim.key} label={dim.label} score={b[ratingKeys[i]]} />
          ))}
        </div>
      </div>

      {/* Rate benchmark */}
      {benchmarkLine && (
        <div className="rounded-xl border border-border bg-primary-tint p-5 mb-8 flex items-center gap-3">
          <TrendingUp size={20} className="text-primary shrink-0" />
          <p className="text-sm text-foreground font-medium">{benchmarkLine}</p>
        </div>
      )}

      {/* Reviews section */}
      {hasFullAccess ? (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Creator Reviews ({reviews.length})
          </h2>
          {/* Legal disclaimer - clarifies that reviews are individual creator
              opinions, not VouchTribe claims. The two links route to the
              brand portal (so brands can respond officially) and the
              grievance officer page (mandatory under India IT Rules 2021).
              Sits as a small italic footnote above the reviews list. */}
          {reviews.length > 0 && (
            <p className="text-xs text-stone-500 italic leading-relaxed text-center mb-6 max-w-3xl mx-auto">
              Reviews represent the personal experiences and opinions of individual verified creators.
              VouchTribe does not endorse or verify specific claims made within reviews.
              Brands can respond via the{' '}
              <Link href="/brand-portal/claim" className="underline hover:text-[#1F4F35]">brand portal</Link>
              {' '}or report defamatory content to our{' '}
              <Link href="/grievance" className="underline hover:text-[#1F4F35]">grievance officer</Link>.
            </p>
          )}
          {reviews.length > 0 ? (
            <BrandReviewsList brandId={b.id} initialReviews={reviews} totalReviews={b.total_reviews} />
          ) : (
            <div className="rounded-xl border border-border bg-card p-8 text-center">
              <p className="text-muted-foreground">No reviews yet. Be the first to review this brand!</p>
              <Link href="/reviews/new" className="mt-3 inline-block">
                <Button size="sm">Write a Review</Button>
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card p-8 text-center mb-8">
          <Lock size={32} className="mx-auto text-muted-foreground mb-3" />
          <h3 className="text-lg font-semibold mb-2">Reviews are visible to verified creators</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Join the community and submit {platformSettings.reviews_for_full_access} reviews to unlock full access to all brand reviews.
          </p>
          <div className="flex justify-center gap-3">
            <Link href="/apply">
              <Button>Apply to Join</Button>
            </Link>
            {!user && (
              <Link href="/login">
                <Button variant="outline">Log in</Button>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <p className="text-xs text-muted-foreground text-center">
        Reviews reflect individual creator experiences and opinions.
      </p>
    </div>
    </div>
    </div>
    </>
  )
}
