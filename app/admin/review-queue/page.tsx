'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { FollowerBadge } from '@/components/FollowerBadge'
import { COLLAB_TYPE_LABELS, RATE_BAND_LABELS, PLATFORM_LABELS, FOLLOWER_BAND_LABELS } from '@/types/database'
import { formatDate } from '@/lib/utils'
import { CheckCircle, XCircle, Shield, Clock } from 'lucide-react'

interface QueueReview {
  id: string
  created_at: string
  brand_name: string
  reviewer_follower_band: string
  reviewer_niche: string[]
  collab_type: string
  collab_platform: string | null
  followers_at_collab: string | null
  collab_source: string | null
  rate_band: string
  rating_pay_timeline: number
  rating_creative_freedom: number
  rating_brief_clarity: number
  rating_communication: number
  rating_overall: number
  would_work_again: string
  experience_summary: string
}

export default function ReviewQueuePage() {
  const [reviews, setReviews] = useState<QueueReview[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [bulkAction, setBulkAction] = useState<'approve' | 'reject' | null>(null)
  const [bulkReason, setBulkReason] = useState('')

  useEffect(() => { loadQueue() }, [])

  async function loadQueue() {
    const supabase = createClient()
    const { data } = await supabase
      .from('reviews')
      .select('id, created_at, brand_id, reviewer_follower_band, reviewer_niche, collab_type, collab_platform, followers_at_collab, collab_source, rate_band, rating_pay_timeline, rating_creative_freedom, rating_brief_clarity, rating_communication, rating_overall, would_work_again, experience_summary')
      .eq('status', 'pending')
      .eq('is_removed', false)
      .order('created_at', { ascending: false })

    if (!data) { setLoading(false); return }

    // Get brand names
    const brandIds = [...new Set(data.map((r: Record<string, unknown>) => r.brand_id as string))]
    const { data: brands } = await supabase.from('brands').select('id, name').in('id', brandIds)
    const brandMap = new Map((brands ?? []).map((b: Record<string, unknown>) => [b.id as string, b.name as string]))

    setReviews(data.map((r: Record<string, unknown>) => ({
      ...r as unknown as QueueReview,
      brand_name: brandMap.get(r.brand_id as string) ?? 'Unknown',
    })))
    setLoading(false)
  }

  async function handleAction(reviewIds: string[], action: 'approve' | 'reject', reason?: string) {
    setActionLoading(reviewIds[0])
    await fetch('/api/admin/review-queue', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ review_ids: reviewIds, action, reason }),
    })
    await loadQueue()
    setSelected(new Set())
    setActionLoading(null)
    setRejectId(null)
    setRejectReason('')
    setBulkAction(null)
    setBulkReason('')
  }

  const allSelected = reviews.length > 0 && reviews.every(r => selected.has(r.id))

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading review queue...</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Review Queue</h1>
          <p className="text-sm text-muted-foreground mt-1">{reviews.length} pending review{reviews.length !== 1 ? 's' : ''}</p>
        </div>
        {selected.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{selected.size} selected</span>
            <Button size="sm" onClick={() => handleAction(Array.from(selected), 'approve')}>
              <CheckCircle size={14} className="mr-1" /> Approve Selected
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setBulkAction('reject')}>
              <XCircle size={14} className="mr-1" /> Reject Selected
            </Button>
          </div>
        )}
      </div>

      {/* Bulk reject modal */}
      {bulkAction === 'reject' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-card rounded-xl p-6 w-full max-w-sm mx-4 shadow-lg">
            <h3 className="font-semibold mb-3">Reject {selected.size} review{selected.size !== 1 ? 's' : ''}?</h3>
            <Textarea value={bulkReason} onChange={(e) => setBulkReason(e.target.value)} placeholder="Reason for rejection" rows={3} />
            <div className="flex gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={() => setBulkAction(null)} className="flex-1">Cancel</Button>
              <Button variant="destructive" size="sm" onClick={() => handleAction(Array.from(selected), 'reject', bulkReason)} className="flex-1">Reject</Button>
            </div>
          </div>
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="rounded-lg bg-card shadow-[var(--shadow-sm)] p-12 text-center">
          <CheckCircle size={48} className="mx-auto text-success mb-4" />
          <h3 className="text-lg font-semibold">Queue empty</h3>
          <p className="text-sm text-muted-foreground">No reviews pending approval.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Select all */}
          <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
            <input type="checkbox" checked={allSelected} onChange={() => {
              if (allSelected) setSelected(new Set())
              else setSelected(new Set(reviews.map(r => r.id)))
            }} className="accent-primary" />
            Select all
          </label>

          {reviews.map((review) => (
            <div key={review.id} className={`rounded-lg border bg-card p-5 ${selected.has(review.id) ? 'border-primary bg-primary-tint' : 'border-muted'}`}>
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={selected.has(review.id)}
                  onChange={() => {
                    const next = new Set(selected)
                    if (next.has(review.id)) next.delete(review.id)
                    else next.add(review.id)
                    setSelected(next)
                  }}
                  className="accent-primary mt-1"
                />
                <div className="flex-1">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-foreground">{review.brand_name}</h3>
                      <p className="text-xs text-muted-foreground">
                        <Shield size={12} className="inline mr-1" />
                        Verified Creator · {FOLLOWER_BAND_LABELS[review.reviewer_follower_band as keyof typeof FOLLOWER_BAND_LABELS]} · {review.reviewer_niche.slice(0, 2).join(', ')}
                        {review.followers_at_collab && ` · Had ${FOLLOWER_BAND_LABELS[review.followers_at_collab as keyof typeof FOLLOWER_BAND_LABELS]} at time`}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDate(review.created_at)}</span>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <Badge variant="default">{COLLAB_TYPE_LABELS[review.collab_type as keyof typeof COLLAB_TYPE_LABELS]}</Badge>
                    {review.collab_platform && <Badge variant="outline">{PLATFORM_LABELS[review.collab_platform as keyof typeof PLATFORM_LABELS]}</Badge>}
                    {review.rate_band !== 'none' && <Badge variant="outline">{RATE_BAND_LABELS[review.rate_band as keyof typeof RATE_BAND_LABELS]}</Badge>}
                    {review.collab_source && <Badge variant="outline">{review.collab_source}</Badge>}
                  </div>

                  {/* Ratings */}
                  <div className="grid grid-cols-5 gap-2 mb-3">
                    {[
                      { label: 'Pay', value: review.rating_pay_timeline },
                      { label: 'Creative', value: review.rating_creative_freedom },
                      { label: 'Brief', value: review.rating_brief_clarity },
                      { label: 'Comms', value: review.rating_communication },
                      { label: 'Overall', value: review.rating_overall },
                    ].map(({ label, value }) => (
                      <div key={label} className="text-center">
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
                        <p className={`text-sm font-semibold ${value >= 4 ? 'text-primary' : value >= 3 ? 'text-secondary-dark' : 'text-red-flag'}`}>{value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Review text */}
                  <p className="text-sm text-foreground leading-relaxed mb-3">{review.experience_summary}</p>

                  {/* Would work again */}
                  <p className="text-xs font-medium mb-3">
                    {review.would_work_again === 'yes' && <span className="text-primary">✓ Would work again</span>}
                    {review.would_work_again === 'no' && <span className="text-red-flag">✗ Would not work again</span>}
                    {review.would_work_again === 'maybe' && <span className="text-secondary-dark">~ Unsure</span>}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2 pt-3 border-t border-muted">
                    <Button size="sm" onClick={() => handleAction([review.id], 'approve')} disabled={actionLoading === review.id}>
                      <CheckCircle size={14} className="mr-1" /> Approve
                    </Button>
                    {rejectId === review.id ? (
                      <div className="flex-1 flex gap-2">
                        <input
                          className="flex-1 h-8 px-3 text-sm rounded border border-border bg-card"
                          placeholder="Rejection reason..."
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                        />
                        <Button size="sm" variant="destructive" onClick={() => handleAction([review.id], 'reject', rejectReason)}>Reject</Button>
                        <Button size="sm" variant="outline" onClick={() => setRejectId(null)}>Cancel</Button>
                      </div>
                    ) : (
                      <Button size="sm" variant="destructive" onClick={() => setRejectId(review.id)}>
                        <XCircle size={14} className="mr-1" /> Reject
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
