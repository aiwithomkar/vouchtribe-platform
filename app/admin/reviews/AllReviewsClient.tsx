'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ChevronDown, ChevronUp, Star, Trash2, CheckCircle, XCircle, ExternalLink } from 'lucide-react'
import Link from 'next/link'

type ReviewStatus = 'pending' | 'approved' | 'rejected'

interface Review {
  id: string
  created_at: string
  status: ReviewStatus
  is_removed: boolean
  rating_overall: number | null
  rating_pay_timeline: number | null
  rating_creative_freedom: number | null
  rating_brief_clarity: number | null
  rating_communication: number | null
  would_work_again: string | null
  experience_summary: string | null
  collab_type: string | null
  collab_platform: string | null
  reviewer_follower_band: string | null
  reviewer_niche: string[] | null
  brand_response: string | null
  rejection_reason: string | null
  reviewer_id: string | null
  brand: { id: string; name: string; slug: string; category: string | null } | null
}

const STATUS_COLORS: Record<string, 'success' | 'warning' | 'destructive' | 'default'> = {
  approved: 'success',
  pending: 'warning',
  rejected: 'destructive',
}

const FOLLOWER_LABELS: Record<string, string> = {
  '5k_10k': '5K–10K',
  '10k_50k': '10K–50K',
  '50k_200k': '50K–200K',
  '200k_1m': '200K–1M',
  '1m_plus': '1M+',
}

export function AllReviewsClient({ reviews: initial }: { reviews: Review[] }) {
  const [reviews, setReviews] = useState(initial)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | ReviewStatus>('all')
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const filtered = filter === 'all'
    ? reviews
    : reviews.filter(r => r.status === filter)

  const counts = {
    all: reviews.length,
    approved: reviews.filter(r => r.status === 'approved').length,
    pending: reviews.filter(r => r.status === 'pending').length,
    rejected: reviews.filter(r => r.status === 'rejected').length,
  }

  async function handleAction(reviewId: string, action: 'approve' | 'reject' | 'delete') {
    setActionLoading(reviewId)

    if (action === 'delete') {
      if (!confirm('Permanently delete this review? This cannot be undone.')) {
        setActionLoading(null)
        return
      }
      const res = await fetch(`/api/admin/reviews/${reviewId}`, { method: 'DELETE' })
      if (res.ok) {
        setReviews(prev => prev.filter(r => r.id !== reviewId))
        if (expanded === reviewId) setExpanded(null)
      }
    } else {
      const res = await fetch(`/api/admin/reviews/${reviewId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: action === 'approve' ? 'approved' : 'rejected' }),
      })
      if (res.ok) {
        setReviews(prev => prev.map(r =>
          r.id === reviewId
            ? { ...r, status: action === 'approve' ? 'approved' : 'rejected' }
            : r
        ))
      }
    }
    setActionLoading(null)
  }

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">All Reviews</h1>
          <p className="text-sm text-muted-foreground mt-1">{reviews.length} total reviews</p>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 mb-4">
        {(['all', 'approved', 'pending', 'rejected'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              filter === s
                ? 'bg-primary text-white'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)} ({counts[s]})
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-stone-50 border-b border-border">
              <th className="text-left px-4 py-3 font-medium text-stone-600 w-8"></th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Brand</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Rating</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Creator tier</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Date</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-12 text-muted-foreground text-sm">
                  No reviews match this filter.
                </td>
              </tr>
            )}
            {filtered.map((review) => (
              <>
                <tr
                  key={review.id}
                  className={`border-b border-border transition-colors ${
                    expanded === review.id ? 'bg-stone-50' : 'hover:bg-stone-50/50'
                  } ${review.is_removed ? 'opacity-50' : ''}`}
                >
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setExpanded(expanded === review.id ? null : review.id)}
                      className="text-stone-400 hover:text-stone-600 transition-colors cursor-pointer"
                    >
                      {expanded === review.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-foreground">
                        {review.brand?.name ?? 'Unknown brand'}
                      </span>
                      {review.brand?.slug && (
                        <Link href={`/brands/${review.brand.slug}`} target="_blank"
                          className="text-stone-400 hover:text-primary transition-colors">
                          <ExternalLink size={11} />
                        </Link>
                      )}
                    </div>
                    {review.brand?.category && (
                      <span className="text-xs text-muted-foreground">{review.brand.category}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Star size={12} className="text-amber-400 fill-amber-400" />
                      <span className="font-medium">{review.rating_overall?.toFixed(1) ?? '-'}</span>
                      <span className="text-xs text-muted-foreground">/5</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {FOLLOWER_LABELS[review.reviewer_follower_band ?? ''] ?? review.reviewer_follower_band ?? '-'}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_COLORS[review.status] ?? 'default'}>
                      {review.status}
                    </Badge>
                    {review.is_removed && <Badge variant="destructive" className="ml-1">removed</Badge>}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {new Date(review.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {review.status === 'pending' && (
                        <>
                          <Button variant="ghost" size="sm"
                            className="h-7 w-7 p-0 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                            title="Approve" disabled={actionLoading === review.id}
                            onClick={() => handleAction(review.id, 'approve')}>
                            <CheckCircle size={14} />
                          </Button>
                          <Button variant="ghost" size="sm"
                            className="h-7 w-7 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                            title="Reject" disabled={actionLoading === review.id}
                            onClick={() => handleAction(review.id, 'reject')}>
                            <XCircle size={14} />
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="sm"
                        className="h-7 w-7 p-0 text-stone-400 hover:text-red-500 hover:bg-red-50"
                        title="Delete permanently" disabled={actionLoading === review.id}
                        onClick={() => handleAction(review.id, 'delete')}>
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </td>
                </tr>

                {expanded === review.id && (
                  <tr key={`${review.id}-expanded`} className="bg-stone-50 border-b border-border">
                    <td colSpan={7} className="px-6 py-4">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        {review.experience_summary && (
                          <div className="col-span-2 md:col-span-3">
                            <p className="text-xs font-medium text-stone-500 mb-1">Experience summary</p>
                            <p className="text-foreground leading-relaxed">{review.experience_summary}</p>
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-medium text-stone-500 mb-2">Ratings</p>
                          <div className="space-y-1 text-xs">
                            {([
                              ['Pay timeline', review.rating_pay_timeline],
                              ['Creative freedom', review.rating_creative_freedom],
                              ['Brief clarity', review.rating_brief_clarity],
                              ['Communication', review.rating_communication],
                            ] as [string, number | null][]).map(([label, val]) => (
                              <div key={label} className="flex justify-between">
                                <span className="text-muted-foreground">{label}</span>
                                <span className="font-medium">{val ?? '-'}/5</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-stone-500 mb-2">Collab details</p>
                          <div className="space-y-1 text-xs">
                            {([
                              ['Platform', review.collab_platform],
                              ['Type', review.collab_type],
                              ['Would work again', review.would_work_again],
                              ['Niche', review.reviewer_niche?.join(', ')],
                            ] as [string, string | null | undefined][]).map(([label, val]) => (
                              <div key={label} className="flex justify-between">
                                <span className="text-muted-foreground">{label}</span>
                                <span className="font-medium capitalize">{val ?? '-'}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-stone-500 mb-2">Meta</p>
                          <div className="space-y-1 text-xs">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Review ID</span>
                              <span className="font-mono text-[10px] text-stone-400">{review.id.slice(0, 8)}…</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Reviewer ID</span>
                              <span className="font-mono text-[10px] text-stone-400">{review.reviewer_id?.slice(0, 8) ?? '-'}…</span>
                            </div>
                          </div>
                        </div>
                        {review.rejection_reason && (
                          <div className="col-span-2 md:col-span-3">
                            <p className="text-xs font-medium text-stone-500 mb-1">Rejection reason</p>
                            <p className="text-red-600 text-xs">{review.rejection_reason}</p>
                          </div>
                        )}
                        {review.brand_response && (
                          <div className="col-span-2 md:col-span-3">
                            <p className="text-xs font-medium text-stone-500 mb-1">Brand response</p>
                            <p className="text-foreground text-xs italic">"{review.brand_response}"</p>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
