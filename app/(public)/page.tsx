import type { Metadata } from 'next'
import Link from 'next/link'
import { createAdminClient } from '@/lib/supabase/admin'
import { loadLandingContent } from '@/lib/content-loader'
import { TrackedLink } from '@/components/TrackedLink'
import { PhoneMockup } from '@/components/PhoneMockup'
import { BrandSearchHero } from '@/components/BrandSearchHero'
import { Shield, Star, CheckCircle, TrendingUp, AlertTriangle, Lock, Zap, Quote } from 'lucide-react'
import { FOLLOWER_BAND_LABELS, RATE_BAND_LABELS, type FollowerBand, type RateBand } from '@/types/database'

export const metadata: Metadata = {
  title: { absolute: 'VouchTribe - Honest Brand Collab Reviews by Indian Creators' },
  description: "India's first creator-to-creator brand review platform. Check pay timelines, creative freedom, and red flags before your next collab. 100% anonymous reviews by verified Indian creators.",
  keywords: 'brand reviews India, creator collab reviews, influencer brand deals, anonymous creator reviews, Indian influencer platform, brand payment reviews, creator economy India, Instagram collab reviews, YouTube brand deals, rate benchmarks India',
  openGraph: {
    title: { absolute: 'VouchTribe - Know the Brand before you say yes' },
    description: 'Honest brand collab reviews by verified Indian creators. Check pay timelines, creative freedom, and red flags before your next collaboration.',
    type: 'website',
    url: 'https://vouchtribe.example.invalid',
    siteName: 'VouchTribe',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title: { absolute: 'VouchTribe - Brand Reviews by Indian Creators' },
    description: 'Know the brand before you say yes. Honest, anonymous collab reviews by verified Indian creators.',
  },
  alternates: { canonical: 'https://vouchtribe.example.invalid' },
}

export default async function LandingPage() {
  // Public stats use admin access because the source tables are RLS-locked.
  // The page only exposes aggregate scores and rows from the safe public view.
  const connected = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
  const adminClient = connected ? createAdminClient() : null

  const [cms, avgDataRes, recentRes] = await Promise.all([
    loadLandingContent(),
    adminClient?.from('reviews').select('rating_overall, would_work_again').eq('is_removed', false).eq('status', 'approved') ?? { data: [], error: null },
    adminClient
      ?.from('public_reviews')
      .select('id, created_at, reviewer_follower_band, reviewer_niche, rating_overall, would_work_again, experience_summary, rate_band, brand:brands(name, slug)')
      .order('created_at', { ascending: false })
      .limit(6) ?? { data: [], error: null },
  ])

  if (avgDataRes.error) console.warn('[homepage stats] avgData query failed:', avgDataRes.error.message)

  const { data: avgData } = avgDataRes
  const { data: recentReviewsRaw } = recentRes

  const avgBrandScore = avgData && avgData.length > 0
    ? (avgData.reduce((sum, r) => sum + (r.rating_overall ?? 0), 0) / avgData.length).toFixed(1)
    : '-'
  const wouldWorkAgainPct = avgData && avgData.length > 0
    ? Math.round((avgData.filter(r => r.would_work_again === 'yes').length / avgData.length) * 100)
    : 0

  type RecentReview = {
    id: string
    created_at: string
    reviewer_follower_band: FollowerBand
    reviewer_niche: string[]
    rating_overall: number
    would_work_again: 'yes' | 'no' | 'maybe'
    experience_summary: string
    rate_band: RateBand | null
    brand: { name: string; slug: string } | { name: string; slug: string }[] | null
  }
  const recentReviews = (recentReviewsRaw ?? []) as unknown as RecentReview[]

  const ringRadius = 24
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset = ringCircumference * (1 - wouldWorkAgainPct / 100)
  const ringColor = wouldWorkAgainPct > 70 ? '#22C55E' : wouldWorkAgainPct >= 40 ? '#F59E0B' : '#EF4444'

  return (
    <div className="buffer-landing">
      <section className="buffer-section buffer-hero scroll-mt-20">
        <div className="buffer-container">
          <div className="buffer-hero-network">
            <div className="buffer-network-node buffer-network-node-1">
              <span className="buffer-network-avatar buffer-network-avatar-lime">VT</span>
              <p>Verified Creator</p>
            </div>
            <div className="buffer-network-node buffer-network-node-2">
              <span className="buffer-network-avatar buffer-network-avatar-blue">100%</span>
              <p>Anonymous Reviews</p>
            </div>
            <div className="buffer-network-node buffer-network-node-3">
              <span className="buffer-network-avatar buffer-network-avatar-coral">DM</span>
              <p>DM Verified</p>
            </div>
            <div className="buffer-network-node buffer-network-node-4">
              <span className="buffer-network-avatar buffer-network-avatar-yellow">✓</span>
              <p>Real Reviews</p>
            </div>

            <div className="buffer-hero-copy">
              <span className="buffer-pill animate-fade-up">{cms.hero_badge}</span>
              <h1 className="font-serif-display buffer-hero-title animate-fade-up" style={{ animationDelay: '120ms' }}>
                {cms.hero_title_line1}
                {cms.hero_title_line2 && <span className="block">{cms.hero_title_line2}</span>}
              </h1>
              <p className="buffer-hero-subtitle animate-fade-up" style={{ animationDelay: '240ms' }}>
                {cms.hero_subtitle}
              </p>
              <div className="buffer-hero-actions animate-fade-up" style={{ animationDelay: '360ms' }}>
                <TrackedLink href="/apply" cta="join_creator" location="hero">
                  <span className="buffer-primary-button">Join as a creator &rarr;</span>
                </TrackedLink>
                <TrackedLink href="/brands" cta="browse_brands" location="hero">
                  <span className="buffer-secondary-button">Browse Brands</span>
                </TrackedLink>
              </div>
              <div className="buffer-search-wrap animate-fade-up" style={{ animationDelay: '480ms' }}>
                <p>Already have a brand in mind?</p>
                <BrandSearchHero />
              </div>
            </div>
          </div>

        </div>
      </section>

      <section className="buffer-section buffer-story scroll-mt-20">
        <div className="buffer-container buffer-split">
          <div>
            <p className="buffer-kicker">Our story</p>
            <h2 className="font-serif-display buffer-section-title">Why we built this</h2>
            <div className="buffer-story-copy">
              <p>Look, we&apos;ve all been there.</p>
              <p>You deliver on time, follow the brief, and then&hellip; radio silence.</p>
              <p>
                There was literally nowhere to check this stuff before saying yes. So we built it.
              </p>
            </div>
          </div>

          <div className="buffer-stat-stack">
            <div className="buffer-stat-card">
              <p className={`buffer-big-stat ${Number(avgBrandScore) >= 4 ? 'text-green-600' : Number(avgBrandScore) >= 3 ? 'text-amber-500' : 'text-red-500'}`}>{avgBrandScore}</p>
              <span>Avg Brand Score</span>
              <div className="buffer-bars">
                {[
                  { label: 'Pay', pct: 80, color: 'bg-green-500' },
                  { label: 'Creative', pct: 70, color: 'bg-green-500' },
                  { label: 'Comms', pct: 60, color: 'bg-amber-400' },
                  { label: 'Brief', pct: 75, color: 'bg-green-500' },
                  { label: 'Overall', pct: 70, color: 'bg-green-500' },
                ].map(({ label, pct, color }) => (
                  <div key={label} className="buffer-bar-row">
                    <span>{label}</span>
                    <div>
                      <i className={color} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="buffer-stat-card buffer-stat-card-green">
              <div className="relative h-20 w-20">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 56 56">
                  <circle cx="28" cy="28" r={ringRadius} fill="none" stroke="rgba(33,49,48,0.14)" strokeWidth="5" />
                  <circle cx="28" cy="28" r={ringRadius} fill="none" stroke={ringColor} strokeWidth="5" strokeLinecap="round" strokeDasharray={ringCircumference} strokeDashoffset={ringOffset} />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-base font-bold text-[#213130]">
                  {wouldWorkAgainPct}%
                </span>
              </div>
              <span>Would Work Again</span>
            </div>
          </div>
        </div>
      </section>

      <section className="buffer-section buffer-steps scroll-mt-20">
        <div className="buffer-container">
          <div className="buffer-section-heading">
            <p className="buffer-kicker">How it works</p>
            <h2 className="font-serif-display buffer-section-title">Get started in 10 minutes</h2>
            <p>Takes about 10 minutes total. Promise.</p>
          </div>
          <div className="buffer-step-grid">
            {cms.how_it_works.map((step, index) => (
              <div key={step.step} className={`buffer-step-card buffer-pastel-${index + 1}`}>
                <span>{step.step}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="buffer-section buffer-features scroll-mt-20">
        <div className="buffer-container">
          <div className="buffer-section-heading">
            <p className="buffer-kicker">Features</p>
            <h2 className="font-serif-display buffer-section-title">
              Everything you need before saying yes
            </h2>
          </div>

          <div className="buffer-feature-grid">
            <div className="buffer-feature-card buffer-feature-large buffer-feature-lime">
              <div className="buffer-icon"><Shield size={18} /></div>
              <h3>Anonymous Brand Reviews</h3>
              <p>Real reviews from verified creators. See how brands pay, communicate, and give creative freedom.</p>
              <div className="buffer-review-preview">
                <div className="flex items-center gap-2.5">
                  <div className="buffer-brand-avatar">LU</div>
                  <div>
                    <p>Demo Studio</p>
                    <span>Beauty &middot; 12 reviews</span>
                  </div>
                </div>
                <div className="flex items-baseline gap-1">
                  <strong>4.2</strong>
                  <span>/5</span>
                  <div className="ml-1.5 flex">
                    {[1,2,3,4].map(i => <Star key={i} size={10} className="fill-amber-400 text-amber-400" />)}
                    <Star size={10} className="fill-none text-gray-300" />
                  </div>
                </div>
                <div className="buffer-mini-review">
                  <p>Verified Creator &middot; 10K-50K &middot; Beauty</p>
                  <div className="flex gap-0.5">
                    {[1,2,3,4].map(i => <Star key={`r1-${i}`} size={7} className="fill-amber-400 text-amber-400" />)}
                    <Star size={7} className="fill-none text-gray-300" />
                  </div>
                  <span>Great experience. Payment came within 7 days. Brief was clear from day one&hellip;</span>
                </div>
                <div className="buffer-mini-review">
                  <p>Verified Creator &middot; 50K-200K &middot; Lifestyle</p>
                  <div className="flex gap-0.5">
                    {[1,2,3].map(i => <Star key={`r2-${i}`} size={7} className="fill-amber-400 text-amber-400" />)}
                    <Star size={7} className="fill-none text-gray-300" />
                    <Star size={7} className="fill-none text-gray-300" />
                  </div>
                  <span>Communication could be better but they gave full creative freedom&hellip;</span>
                </div>
              </div>
            </div>

            <div className="buffer-feature-card buffer-feature-yellow">
              <div className="buffer-icon"><TrendingUp size={18} /></div>
              <h3>Rate Benchmarks</h3>
              <strong>₹15K–25K</strong>
              <p>per Instagram Reel</p>
              <span>Lifestyle &middot; 10K-50K creators</span>
            </div>

            <div className="buffer-feature-card buffer-feature-coral">
              <div className="buffer-icon"><AlertTriangle size={18} /></div>
              <h3>Red Flag Alerts</h3>
              <p>Brands that ghost or delay payments get flagged automatically.</p>
              <div className="buffer-chip-row">
                {['Late payments', 'Ghosts after delivery', 'Changes brief repeatedly'].map(flag => (
                  <span key={flag}>
                    <AlertTriangle size={9} />
                    {flag}
                  </span>
                ))}
              </div>
            </div>

            <div className="buffer-feature-card buffer-feature-white">
              <div className="buffer-icon"><CheckCircle size={18} /></div>
              <h3>Verified Creators Only</h3>
              <div className="buffer-flow">
                <span>Instagram DM</span>
                <i>&rarr;</i>
                <span><CheckCircle size={8} /> Verified</span>
              </div>
            </div>

            <div className="buffer-feature-card buffer-feature-wide buffer-feature-blue">
              <div className="buffer-icon"><Zap size={18} /></div>
              <h3>Brands Active in Your Space</h3>
              <p>See which brands are actively collaborating with creators in your niche.</p>
              <div className="buffer-brand-row">
                {[
                  { name: 'Demo Studio', score: 4.2 },
                  { name: 'Demo Colour', score: 5.0 },
                  { name: 'Demo Glow', score: 3.8 },
                  { name: 'Demo Audio', score: 2.1 },
                  { name: 'Demo Skincare', score: 4.5 },
                ].map(({ name, score }) => (
                  <div key={name}>
                    <span>{name[0]}</span>
                    <p>{name}</p>
                    <strong className={score >= 4 ? 'text-green-600' : score >= 3 ? 'text-amber-500' : 'text-red-500'}>{score.toFixed(1)}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="buffer-feature-card buffer-feature-wide buffer-feature-lavender">
              <div className="buffer-icon"><TrendingUp size={18} /></div>
              <h3>Compare Across Niches</h3>
              <p>Real rate data from verified creators - by niche, follower band, and deliverable.</p>
              <div className="buffer-niche-grid">
                {[
                  { niche: 'Beauty', range: '₹12K–18K' },
                  { niche: 'Tech', range: '₹20K–35K' },
                  { niche: 'Lifestyle', range: '₹15K–25K' },
                ].map(({ niche, range }) => (
                  <div key={niche}>
                    <span>{niche}</span>
                    <strong>{range}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="buffer-feature-card buffer-feature-white">
              <div className="buffer-icon"><Lock size={18} /></div>
              <h3>100% Anonymous</h3>
              <div className="buffer-lock-label">
                <Lock size={9} />
                <span>Verified Creator &middot; 10K-50K &middot; Beauty</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="buffer-section buffer-mid-cta scroll-mt-20">
        <div className="buffer-container">
          <div className="buffer-cta-band">
            <h2 className="font-serif-display">{cms.cta_title}</h2>
            <p>{cms.cta_subtitle}</p>
            <TrackedLink href="/apply" cta="join_creator" location="mid">
              <span className="buffer-primary-button">Join as a creator &rarr;</span>
            </TrackedLink>
          </div>
        </div>
      </section>

      {recentReviews.length >= 5 && (
        <section className="buffer-section buffer-community scroll-mt-20">
          <div className="buffer-container">
            <div className="buffer-section-heading">
              <p className="buffer-kicker">From the community</p>
              <h2 className="font-serif-display buffer-section-title">What creators are saying</h2>
              <p>Real reviews from verified Indian creators. Anonymous, honest, and never edited.</p>
            </div>

            <div className="buffer-review-grid">
              {recentReviews.slice(0, 6).map((review) => {
                const brand = Array.isArray(review.brand) ? review.brand[0] : review.brand
                const niche = review.reviewer_niche?.[0] ?? 'Creator'
                const followerLabel = FOLLOWER_BAND_LABELS[review.reviewer_follower_band] ?? review.reviewer_follower_band
                const payLabel = review.rate_band && review.rate_band !== 'none'
                  ? RATE_BAND_LABELS[review.rate_band]
                  : review.rate_band === 'none' ? 'Gifted' : null
                const scoreColor = review.rating_overall >= 4 ? 'text-green-600' : review.rating_overall >= 3 ? 'text-amber-600' : 'text-red-500'
                const scoreFillColor = review.rating_overall >= 4 ? 'fill-green-500 text-green-500' : review.rating_overall >= 3 ? 'fill-amber-500 text-amber-500' : 'fill-red-500 text-red-500'
                const wouldWorkColor =
                  review.would_work_again === 'yes' ? 'bg-green-50 text-green-700 border-green-100' :
                  review.would_work_again === 'no' ? 'bg-red-50 text-red-700 border-red-100' :
                  'bg-amber-50 text-amber-700 border-amber-100'
                const wouldWorkLabel =
                  review.would_work_again === 'yes' ? 'Would work again' :
                  review.would_work_again === 'no' ? 'Would not work again' :
                  'Maybe again'
                const summary = (review.experience_summary ?? '').length > 180
                  ? `${review.experience_summary.slice(0, 180).trim()}…`
                  : review.experience_summary

                return (
                  <Link
                    key={review.id}
                    href={brand ? `/brands/${brand.slug}` : '#'}
                    className="buffer-review-card group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p>Reviewed</p>
                        <h3>{brand?.name ?? 'Brand'}</h3>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star size={14} className={scoreFillColor} />
                        <span className={`text-sm font-bold ${scoreColor}`}>{review.rating_overall.toFixed(1)}</span>
                      </div>
                    </div>

                    <Quote size={16} className="text-[#b0ec9c]" />
                    <p>{summary}</p>

                    <div className="buffer-review-tags">
                      <span>{followerLabel}</span>
                      <span>{niche}</span>
                      {payLabel && <span>{payLabel}</span>}
                    </div>
                    <div className="buffer-review-footer">
                      <p>Verified Creator</p>
                      <span className={wouldWorkColor}>{wouldWorkLabel}</span>
                    </div>
                  </Link>
                )
              })}
            </div>

            <div className="mt-8 text-center md:mt-10">
              <Link href="/brands" className="buffer-text-link">
                Browse all brands &rarr;
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="buffer-section buffer-dashboard scroll-mt-20">
        <div className="buffer-container buffer-split">
          <div>
            <p className="buffer-kicker">Your dashboard</p>
            <h2 className="font-serif-display buffer-section-title">Everything in one place</h2>
            <p className="buffer-dashboard-copy">
              Track your reviews, discover brands, check rates, and manage collabs - all from one dashboard built for Indian creators.
            </p>
            <TrackedLink href="/apply" cta="join_creator" location="mid">
              <span className="buffer-primary-button">Join as a creator &rarr;</span>
            </TrackedLink>
          </div>
          <div className="buffer-phone-wrap">
            <PhoneMockup />
          </div>
        </div>
      </section>

      <section className="buffer-section buffer-faq scroll-mt-20">
        <div className="buffer-container buffer-narrow">
          <div className="buffer-section-heading">
            <p className="buffer-kicker">FAQ</p>
            <h2 className="font-serif-display buffer-section-title">Frequently asked questions</h2>
          </div>
          <div className="buffer-faq-list">
            {[
              { q: 'Who can join?', a: 'Any creator based in India with 5K+ followers on Instagram or YouTube who\'s done at least one collab - paid, gifted, or barter.' },
              { q: 'Is it really anonymous?', a: 'Yes. Brands cannot see who posted a review. Ever. The only thing visible is your follower range and niche.' },
              { q: 'How do you verify creators?', a: 'We DM you from our official account and check that your profile matches what you told us. Simple.' },
              { q: 'Can brands see who reviewed them?', a: 'Never. Reviews show up as "Verified Creator · 10K–50K · Lifestyle" - that\'s it.' },
              { q: 'What if a brand disputes my review?', a: 'They can flag it, but your identity stays hidden. We might ask for evidence privately. The review stays up unless it breaks our guidelines.' },
              { q: 'Is it free?', a: 'Completely free for creators. Always will be.' },
              { q: 'I\'m managed by an agency. Can I still join?', a: 'Absolutely. Your reviews are still 100% anonymous.' },
              { q: 'What counts as a "collab"?', a: 'Anything where you created content for a brand - paid, gifted, or barter.' },
            ].map(({ q, a }) => (
              <details key={q} className="group">
                <summary>
                  {q}
                  <span className="group-open:hidden">+</span>
                  <span className="hidden group-open:inline">&minus;</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="buffer-section buffer-final scroll-mt-20">
        <div className="buffer-container buffer-narrow">
          <h2 className="font-serif-display">Ready to check brands before you collab?</h2>
          <p>Join hundreds of Indian creators who are already reviewing brands anonymously.</p>
          <div className="buffer-hero-actions">
            <TrackedLink href="/apply" cta="join_creator" location="final">
              <span className="buffer-primary-button">Join as a creator &rarr;</span>
            </TrackedLink>
            <Link href="/login">
              <span className="buffer-dark-secondary-button">Already have an account? Log in</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="buffer-made-by">
        Made by creators who got tired of going in blind. 🇮🇳
      </div>
    </div>
  )
}
