'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { StarRating } from '@/components/StarRating'
import { FollowerBadge } from '@/components/FollowerBadge'
import type { FollowerBand } from '@/types/database'
import { AlertTriangle, CheckCircle, XCircle, Shield } from 'lucide-react'

interface FlaggedReview {
  id: string
  notification_id: string
  brand_name: string
  reviewer_follower_band: FollowerBand
  reviewer_niche: string[]
  rating_overall: number
  experience_summary: string
  flags: { type: string; detail: string; severity: string }[]
  flagged_at: string
}

export default function ModerationPage() {
  const [reviews, setReviews] = useState<FlaggedReview[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()

      // Get AI-flagged notifications with review data
      const { data: notifications } = await supabase
        .from('notifications')
        .select('id, created_at, payload')
        .eq('type', 'review_flagged_by_ai')
        .order('created_at', { ascending: false })
        .limit(50)

      if (!notifications || notifications.length === 0) {
        setLoading(false)
        return
      }

      // Fetch the associated reviews
      const flagged: FlaggedReview[] = []
      for (const notif of notifications) {
        const payload = notif.payload as { review_id?: string; flags?: { type: string; detail: string; severity: string }[] }
        if (!payload?.review_id) continue

        const { data: review } = await supabase
          .from('reviews')
          .select('id, experience_summary, rating_overall, reviewer_follower_band, reviewer_niche, brand_id, is_removed')
          .eq('id', payload.review_id)
          .single()

        if (!review || review.is_removed) continue

        const { data: brand } = await supabase
          .from('brands')
          .select('name')
          .eq('id', review.brand_id)
          .single()

        flagged.push({
          id: review.id,
          notification_id: notif.id,
          brand_name: brand?.name ?? 'Unknown',
          reviewer_follower_band: review.reviewer_follower_band,
          reviewer_niche: review.reviewer_niche,
          rating_overall: review.rating_overall ?? 0,
          experience_summary: review.experience_summary,
          flags: payload.flags ?? [],
          flagged_at: notif.created_at,
        })
      }

      setReviews(flagged)
      setLoading(false)
    }
    load()
  }, [])

  async function handleAction(reviewId: string, notificationId: string, action: 'approve' | 'reject') {
    if (action === 'reject') {
      // Soft-delete the review
      const supabase = createClient()
      await fetch(`/api/reviews/${reviewId}`, { method: 'DELETE' })
    }
    // Remove from list regardless of action
    setReviews(reviews.filter((r) => r.id !== reviewId))
  }

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading flagged reviews...</div>

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Review Moderation</h1>
        <p className="text-sm text-muted-foreground mt-1">
          AI-flagged reviews that may violate community guidelines. Review and approve or reject.
        </p>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <Badge variant="destructive">{reviews.length} flagged</Badge>
        <span className="text-xs text-muted-foreground">
          Reviews are flagged by AI before going live. Approved reviews are published immediately.
        </span>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <CheckCircle size={48} className="mx-auto text-success mb-4" />
          <h3 className="text-lg font-semibold">All clear!</h3>
          <p className="text-sm text-muted-foreground">No reviews need moderation right now.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-foreground">{review.brand_name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Shield size={14} className="text-primary" />
                    <span className="text-sm text-muted-foreground">Verified Creator</span>
                    <FollowerBadge followerBand={review.reviewer_follower_band} niche={review.reviewer_niche} />
                  </div>
                </div>
                <StarRating value={review.rating_overall} readonly size="sm" />
              </div>

              <div className="rounded-lg bg-muted/50 p-4 mb-4">
                <p className="text-sm text-foreground">{review.experience_summary}</p>
              </div>

              <div className="space-y-2 mb-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">AI Flags</p>
                {review.flags.map((flag, i) => (
                  <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-red-flag-bg/50">
                    <AlertTriangle size={14} className="mt-0.5 text-red-flag shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={flag.severity === 'high' ? 'destructive' : flag.severity === 'medium' ? 'warning' : 'default'} className="text-xs">
                          {flag.severity}
                        </Badge>
                        <span className="text-xs font-medium text-foreground">{flag.type.replace(/_/g, ' ')}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{flag.detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-border">
                <span className="text-xs text-muted-foreground">
                  Flagged {new Date(review.flagged_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleAction(review.id, review.notification_id, 'reject')}>
                    <XCircle size={14} className="mr-1" /> Reject
                  </Button>
                  <Button size="sm" onClick={() => handleAction(review.id, review.notification_id, 'approve')}>
                    <CheckCircle size={14} className="mr-1" /> Approve & Publish
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
