'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { SAFE_REVIEW_COLUMNS } from '@/lib/safe-columns'
import { ReviewCard } from '@/components/ReviewCard'
import { Button } from '@/components/ui/Button'
import type { Review } from '@/types/database'

interface BrandReviewsListProps {
  brandId: string
  initialReviews: (Review & { upvote_count?: number })[]
  totalReviews: number
}

const PAGE_SIZE = 10

export function BrandReviewsList({ brandId, initialReviews, totalReviews }: BrandReviewsListProps) {
  const [reviews, setReviews] = useState(initialReviews)
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)
  const hasMore = reviews.length < totalReviews

  const { user } = useAuth()

  // Load user's upvotes on mount
  useEffect(() => {
    async function loadUpvotes() {
      if (!user) return
      const supabase = createClient()

      const reviewIds = reviews.map(r => r.id)
      const { data } = await supabase
        .from('review_upvotes')
        .select('review_id')
        .eq('member_id', user.id)
        .in('review_id', reviewIds)

      if (data) {
        setUpvotedIds(new Set(data.map(d => d.review_id)))
      }
    }
    loadUpvotes()
  }, [reviews])

  async function handleUpvote(reviewId: string) {
    const res = await fetch('/api/reviews/upvote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ review_id: reviewId }),
    })
    const data = await res.json()

    // Update local state
    setUpvotedIds(prev => {
      const next = new Set(prev)
      if (data.upvoted) next.add(reviewId)
      else next.delete(reviewId)
      return next
    })

    setReviews(prev => prev.map(r =>
      r.id === reviewId
        ? { ...r, upvote_count: (r.upvote_count ?? 0) + (data.upvoted ? 1 : -1) }
        : r
    ))
  }

  async function loadMore() {
    setLoading(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('reviews')
      .select(SAFE_REVIEW_COLUMNS)
      .eq('brand_id', brandId)
      .eq('is_removed', false)
      .eq('status', 'approved')
      .order('upvote_count', { ascending: false })
      .order('created_at', { ascending: false })
      .range(reviews.length, reviews.length + PAGE_SIZE - 1)

    if (data) {
      setReviews([...reviews, ...(data as unknown as (Review & { upvote_count?: number })[])])
    }
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <ReviewCard
          key={review.id}
          review={review}
          isUpvoted={upvotedIds.has(review.id)}
          onUpvote={handleUpvote}
        />
      ))}

      {hasMore && (
        <div className="text-center pt-4">
          <Button variant="outline" onClick={loadMore} disabled={loading}>
            {loading ? 'Loading...' : `Load more reviews (${totalReviews - reviews.length} remaining)`}
          </Button>
        </div>
      )}
    </div>
  )
}
