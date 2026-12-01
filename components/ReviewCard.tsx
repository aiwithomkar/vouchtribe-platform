'use client'

import { useState } from 'react'
import { FollowerBadge } from '@/components/FollowerBadge'
import { ReportReviewModal } from '@/components/ReportReviewModal'
import { COLLAB_TYPE_LABELS, RATE_BAND_LABELS, PLATFORM_LABELS, FOLLOWER_BAND_LABELS, type Review } from '@/types/database'
import { formatDate } from '@/lib/utils'
import { ThumbsUp, Flag, AlertTriangle } from 'lucide-react'

// Collab type badge colors per spec
const COLLAB_BADGE_STYLES: Record<string, string> = {
  paid: 'bg-primary-tint text-primary',
  gifted: 'bg-secondary-tint text-secondary-dark',
  barter: 'bg-muted text-foreground-body',
  affiliate: 'bg-muted text-foreground-body',
}

// Score color per spec
function ratingColor(score: number): string {
  if (score >= 4) return 'text-primary'
  if (score >= 3) return 'text-secondary-dark'
  return 'text-red-flag'
}

function ContextLine({ review }: { review: Review }) {
  const followersAtCollab = review.followers_at_collab
  const collabSource = review.collab_source
  if (!followersAtCollab && !collabSource) return null
  return (
    <p className="text-xs text-muted-foreground">
      {followersAtCollab && `Had ${FOLLOWER_BAND_LABELS[followersAtCollab] ?? followersAtCollab} followers at the time`}
      {followersAtCollab && collabSource && ' · '}
      {collabSource && `Source: ${collabSource}`}
    </p>
  )
}

// Time ago helper
function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days < 1) return 'today'
  if (days < 30) return `${days}d ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return `${Math.floor(days / 365)}y ago`
}

interface ReviewCardProps {
  review: Review & { upvote_count?: number }
  showActions?: boolean
  isUpvoted?: boolean
  onUpvote?: (reviewId: string) => void
}

export function ReviewCard({ review, showActions = true, isUpvoted = false, onUpvote }: ReviewCardProps) {
  const [showReport, setShowReport] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const longText = review.experience_summary.length > 200

  const ratings = [
    { label: 'Pay', value: review.rating_pay_timeline },
    { label: 'Creative', value: review.rating_creative_freedom },
    { label: 'Brief', value: review.rating_brief_clarity },
    { label: 'Comms', value: review.rating_communication },
    { label: 'Overall', value: review.rating_overall },
  ]

  return (
    <>
      <div className="glass-subtle p-5 space-y-3">
        {/* Attribution */}
        <p className="text-xs text-muted-foreground">
          Verified Creator · {FOLLOWER_BAND_LABELS[review.reviewer_follower_band]} · {review.reviewer_niche.slice(0, 2).join(', ')} · {timeAgo(review.created_at)}
        </p>

        {/* Badges */}
        <div className="flex flex-wrap gap-1.5">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${COLLAB_BADGE_STYLES[review.collab_type] ?? 'bg-muted text-foreground-body'}`}>
            {COLLAB_TYPE_LABELS[review.collab_type]}
          </span>
          {review.collab_platform && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-foreground-body">
              {PLATFORM_LABELS[review.collab_platform]}
            </span>
          )}
          {review.rate_band !== 'none' && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
              {RATE_BAND_LABELS[review.rate_band]}
            </span>
          )}
        </div>

        {/* Context */}
        <ContextLine review={review} />

        {/* Compact ratings row */}
        <div className="grid grid-cols-5 gap-2">
          {ratings.map(({ label, value }) => (
            <div key={label} className="text-center">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
              <p className={`text-sm font-semibold ${ratingColor(value)}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Experience text - clamped to 3 lines */}
        <div>
          <p className={`text-sm text-foreground leading-relaxed ${!expanded && longText ? 'line-clamp-3' : ''}`}>
            {review.experience_summary}
          </p>
          {longText && !expanded && (
            <button onClick={() => setExpanded(true)} className="text-xs text-primary font-medium mt-1 cursor-pointer">
              Read more
            </button>
          )}
        </div>

        {/* Would work again */}
        <p className="text-xs font-medium">
          {review.would_work_again === 'yes' && <span className="text-primary">✓ Would work again</span>}
          {review.would_work_again === 'no' && <span className="text-red-flag">✗ Would not work again</span>}
          {review.would_work_again === 'maybe' && <span className="text-secondary-dark">~ Unsure</span>}
        </p>

        {/* Red flags */}
        {review.contract_red_flags?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {review.contract_red_flags.map((flag) => (
              <span key={flag} className="inline-flex items-center gap-1 rounded-full bg-red-flag-bg px-2 py-0.5 text-xs text-red-flag">
                <AlertTriangle size={10} />
                {flag}
              </span>
            ))}
          </div>
        )}

        {/* Brand response */}
        {review.brand_response && (
          <div className="ml-4 pl-3 border-l-2 border-primary bg-muted rounded-r p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Brand response</p>
            <p className="text-xs text-foreground-body">{review.brand_response}</p>
          </div>
        )}

        {/* Dispute */}
        {review.is_under_dispute && (
          <span className="inline-flex text-xs px-2 py-0.5 rounded-full bg-secondary-tint text-secondary-dark font-medium">Under Review</span>
        )}

        {/* Actions - right-aligned */}
        {showActions && (
          <div className="flex items-center justify-end gap-4 pt-2 border-t border-muted">
            <button
              onClick={() => onUpvote?.(review.id)}
              className={`flex items-center gap-1 text-xs min-h-[44px] transition-colors duration-150 cursor-pointer ${
                isUpvoted ? 'text-primary font-medium bg-primary-tint px-2 rounded-full' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <ThumbsUp size={14} className={isUpvoted ? 'fill-primary' : ''} />
              Helpful{(review.upvote_count ?? 0) > 0 ? ` (${review.upvote_count})` : ''}
            </button>
            <button
              onClick={() => setShowReport(true)}
              className="text-xs text-muted-foreground hover:text-red-flag transition-colors duration-150 cursor-pointer min-h-[44px]"
            >
              Report
            </button>
          </div>
        )}
      </div>

      {showReport && (
        <ReportReviewModal reviewId={review.id} onClose={() => setShowReport(false)} />
      )}
    </>
  )
}
