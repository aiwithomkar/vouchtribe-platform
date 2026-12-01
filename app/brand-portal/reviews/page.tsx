'use client'
import { BackLink } from "@/components/BackLink"

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { ReviewCard } from '@/components/ReviewCard'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import type { Review } from '@/types/database'
import { MessageSquare, AlertTriangle, Clock, CheckCircle2, ExternalLink } from 'lucide-react'
import { Skeleton, ReviewCardSkeleton } from '@/components/Skeleton'

// public_reviews view excludes reviewer_id / evidence_urls / status /
// rejection_reason (per migrations 0009 + 0012). It also pre-filters
// is_removed AND status='approved'. Brand reps query through the view
// to enforce anonymity at the DB layer - they see exactly the same
// projection as anonymous public visitors on /brands/[slug].
//
// Kept local (not in lib/safe-columns.ts) because SAFE_REVIEW_COLUMNS
// over there includes `status` and `rejection_reason` for member-facing
// reads of the raw `reviews` table; that constant must stay unchanged.
const PUBLIC_REVIEW_COLUMNS = [
  'id', 'created_at', 'updated_at', 'brand_id',
  'reviewer_follower_band', 'reviewer_niche',
  'collab_platform', 'collab_type', 'collab_month', 'collab_year',
  'deliverables', 'rate_band',
  'rating_pay_timeline', 'rating_creative_freedom',
  'rating_brief_clarity', 'rating_communication', 'rating_overall',
  'would_work_again', 'experience_summary',
  'contract_red_flags', 'is_under_dispute',
  'brand_response', 'brand_responded_at', 'upvote_count',
].join(', ')

export default function BrandReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [brandSlug, setBrandSlug] = useState('')
  const [loading, setLoading] = useState(true)

  // Respond state
  const [respondingTo, setRespondingTo] = useState<string | null>(null)
  const [responseText, setResponseText] = useState('')
  const [responding, setResponding] = useState(false)

  // Dispute state
  const [disputingTo, setDisputingTo] = useState<string | null>(null)
  const [disputeReason, setDisputeReason] = useState('')
  const [disputing, setDisputing] = useState(false)
  const [disputeError, setDisputeError] = useState('')

  const { user } = useAuth()

  useEffect(() => {
    async function load() {
      if (!user) return
      const supabase = createClient()

      const { data: brand } = await supabase
        .from('brands')
        .select('id, slug')
        .eq('claimed_by', user.id)
        .single()

      if (!brand) { setLoading(false); return }
      setBrandSlug(brand.slug)

      // Read via public_reviews view - bypasses the "Full members can view
      // reviews" RLS policy on the raw `reviews` table that excludes
      // brand_rep role. View is anonymity-safe + already filters
      // status='approved' AND not-is_removed at the DB layer (migration
      // 0012), so the .eq('is_removed', false) filter is redundant.
      const { data } = await supabase
        .from('public_reviews')
        .select(PUBLIC_REVIEW_COLUMNS)
        .eq('brand_id', brand.id)
        .order('created_at', { ascending: false })

      setReviews((data as unknown as Review[]) ?? [])
      setLoading(false)
    }
    load()
  }, [user])

  async function handleRespond(reviewId: string) {
    if (!responseText.trim() || !brandSlug) return
    setResponding(true)

    await fetch(`/api/brands/${brandSlug}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ review_id: reviewId, response_text: responseText }),
    })

    setReviews(reviews.map(r =>
      r.id === reviewId ? { ...r, brand_response: responseText, brand_responded_at: new Date().toISOString() } : r
    ))
    setRespondingTo(null)
    setResponseText('')
    setResponding(false)
  }

  async function handleDispute(reviewId: string) {
    if (!disputeReason.trim() || !brandSlug) return
    setDisputing(true)
    setDisputeError('')

    const res = await fetch(`/api/brands/${brandSlug}/dispute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ review_id: reviewId, reason: disputeReason }),
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      setDisputeError(body.error ?? 'Something went wrong — try again.')
      setDisputing(false)
      return
    }

    // Optimistically mark the review as under dispute in local state
    setReviews(reviews.map(r =>
      r.id === reviewId ? { ...r, is_under_dispute: true } : r
    ))
    setDisputingTo(null)
    setDisputeReason('')
    setDisputing(false)
  }

  function cancelDispute() {
    setDisputingTo(null)
    setDisputeReason('')
    setDisputeError('')
  }

  if (loading) {
    return (
      <div className="max-w-3xl">
        <Skeleton className="h-4 w-36 mb-6" />
        <Skeleton className="h-8 w-44 mb-2" />
        <Skeleton className="h-4 w-64 mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <ReviewCardSkeleton key={i} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl animate-fade-up">
      <BackLink href="/brand-portal/dashboard" label="Back to dashboard" />
      <h1 className="text-2xl font-bold text-foreground mb-2">Your Reviews</h1>
      <p className="text-muted-foreground mb-8">
        {reviews.length} review{reviews.length !== 1 ? 's' : ''} from verified creators
      </p>

      {reviews.length === 0 ? (
        <div className="glass-subtle p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-tint">
            <MessageSquare size={24} className="text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">No reviews yet</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-5">
            When verified creators review their collabs with you, they&apos;ll appear here — and you&apos;ll be able to respond publicly and build your reputation.
          </p>
          {brandSlug && (
            <a
              href={`/brands/${brandSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              View your public profile <ExternalLink size={14} />
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id}>
              <ReviewCard review={review} />

              {/* Action toolbar — respond is the primary tool, dispute the quiet
                  escape hatch. Same handlers/state as before, presentation only. */}
              <div className="mt-2 rounded-xl border border-border bg-card px-4 py-3">
                {respondingTo === review.id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={responseText}
                      onChange={(e) => setResponseText(e.target.value)}
                      placeholder="Write a public response (max 200 characters)..."
                      maxLength={200}
                      rows={3}
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{responseText.length}/200</span>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => { setRespondingTo(null); setResponseText('') }}>
                          Cancel
                        </Button>
                        <Button size="sm" onClick={() => handleRespond(review.id)} disabled={responding || !responseText.trim()}>
                          {responding ? 'Posting...' : 'Post Response'}
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : disputingTo === review.id ? (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 space-y-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle size={16} className="text-amber-600 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-amber-900">Dispute this review</p>
                        <p className="text-xs text-amber-700 mt-0.5">
                          Explain why you believe this review is inaccurate or violates guidelines. VouchTribe will review your dispute and contact both parties if needed. The review remains visible while under review.
                        </p>
                      </div>
                    </div>
                    <Textarea
                      value={disputeReason}
                      onChange={(e) => { setDisputeReason(e.target.value); setDisputeError('') }}
                      placeholder="Describe why you believe this review is inaccurate or violates guidelines (min 20 characters)..."
                      rows={4}
                    />
                    {disputeError && (
                      <p className="text-xs text-destructive">{disputeError}</p>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{disputeReason.length}/1000</span>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={cancelDispute}>
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDispute(review.id)}
                          disabled={disputing || disputeReason.trim().length < 20}
                        >
                          {disputing ? 'Filing...' : 'File Dispute'}
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {!review.brand_response ? (
                      <Button size="sm" onClick={() => setRespondingTo(review.id)}>
                        <MessageSquare size={14} className="mr-1" /> Respond Publicly
                      </Button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                        <CheckCircle2 size={14} /> Responded
                        {review.brand_responded_at
                          ? ` · ${new Date(review.brand_responded_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
                          : ''}
                      </span>
                    )}
                    {review.is_under_dispute ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-amber-600">
                        <Clock size={13} /> Under review by VouchTribe
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => { setDisputingTo(review.id); setDisputeError('') }}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors duration-150"
                      >
                        <AlertTriangle size={13} /> Dispute this review
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
