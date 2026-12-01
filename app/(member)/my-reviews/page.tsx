'use client'
import { BackLink } from "@/components/BackLink"

import { SAFE_REVIEW_COLUMNS } from '@/lib/safe-columns'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { ReviewCard } from '@/components/ReviewCard'
import { Button } from '@/components/ui/Button'
import { ShareReviewButton } from '@/components/ShareReviewButton'
import type { Review } from '@/types/database'
import { PenSquare, MessageSquare, Trash2 } from 'lucide-react'
import Link from 'next/link'

// Review with the joined brand row (name + slug only - anonymity-safe)
type MyReview = Review & { brand?: { name: string; slug: string } | null }

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState<MyReview[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { user } = useAuth()

  useEffect(() => {
    async function load() {
      if (!user) return
      const supabase = createClient()

      const { data } = await supabase
        .from('reviews')
        .select(`${SAFE_REVIEW_COLUMNS}, brand:brands(name, slug)`)
        .eq('reviewer_id', user.id)
        .eq('is_removed', false)
        .order('created_at', { ascending: false })

      setReviews((data as unknown as MyReview[]) ?? [])
      setLoading(false)
    }
    load()
  }, [user])

  async function handleDelete(reviewId: string) {
    setDeleting(true)
    const res = await fetch(`/api/reviews/${reviewId}`, { method: 'DELETE' })
    if (res.ok) {
      setReviews(reviews.filter(r => r.id !== reviewId))
    }
    setDeleteConfirm(null)
    setDeleting(false)
  }

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading your reviews...</div>

  return (
    <div>
      <BackLink href="/dashboard" label="Back to dashboard" />
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Reviews</h1>
          <p className="text-muted-foreground">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'} submitted</p>
        </div>
        <Link href="/reviews/new">
          <Button>
            <PenSquare size={16} className="mr-2" /> Write a Review
          </Button>
        </Link>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <MessageSquare size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No reviews yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Your submitted reviews will appear here.</p>
          <Link href="/reviews/new">
            <Button>Write your first review</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const createdAt = new Date(review.created_at)
            const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
            const canEdit = createdAt > weekAgo

            return (
              <div key={review.id}>
                {/* Status badge */}
                <div className="flex items-center gap-2 mb-1">
                  {review.status === 'pending' && <span className="text-xs px-2 py-0.5 rounded-full bg-secondary-tint text-secondary-dark font-medium">⏳ Pending review</span>}
                  {review.status === 'approved' && <span className="text-xs px-2 py-0.5 rounded-full bg-primary-tint text-primary font-medium">✓ Approved</span>}
                  {review.status === 'rejected' && (
                    <div>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-flag-bg text-red-flag font-medium">✗ Rejected</span>
                      {review.rejection_reason && <p className="text-xs text-red-flag mt-1">Reason: {review.rejection_reason}</p>}
                    </div>
                  )}
                </div>
                <ReviewCard review={review} showActions={false} />
                <div className="mt-2 pl-4 flex flex-wrap gap-2">
                  {canEdit && (
                    <Link href={`/reviews/${review.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <PenSquare size={14} className="mr-1" /> Edit
                      </Button>
                    </Link>
                  )}
                  {/* Only allow sharing approved reviews - pending/rejected shouldn't be promoted */}
                  {review.status === 'approved' && review.brand && (
                    <ShareReviewButton
                      brandName={review.brand.name}
                      brandSlug={review.brand.slug}
                      ratingOverall={review.rating_overall}
                      experienceSummary={review.experience_summary}
                      reviewerFollowerBand={review.reviewer_follower_band}
                      reviewerNiche={review.reviewer_niche}
                      wouldWorkAgain={review.would_work_again}
                    />
                  )}
                  {deleteConfirm === review.id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-destructive">Delete this review?</span>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(review.id)} disabled={deleting}>
                        {deleting ? 'Deleting...' : 'Yes, delete'}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
                    </div>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={() => setDeleteConfirm(review.id)}>
                      <Trash2 size={14} className="mr-1" /> Delete
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
