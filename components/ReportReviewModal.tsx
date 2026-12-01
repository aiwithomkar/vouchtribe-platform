'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { Flag, X } from 'lucide-react'

interface ReportReviewModalProps {
  reviewId: string
  onClose: () => void
}

const REASONS = [
  { value: 'fake_review', label: 'Fake review' },
  { value: 'promotional', label: 'Promotional content' },
  { value: 'abusive', label: 'Abusive language' },
  { value: 'other', label: 'Other' },
]

export function ReportReviewModal({ reviewId, onClose }: ReportReviewModalProps) {
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit() {
    if (!reason) return
    setLoading(true)
    setError('')

    const res = await fetch('/api/reviews/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ review_id: reviewId, reason, details: details || null }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'Failed to report')
      setLoading(false)
      return
    }

    setDone(true)
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-card rounded-xl border border-border p-6 w-full max-w-sm mx-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
        {done ? (
          <div className="text-center py-4">
            <Flag size={24} className="mx-auto text-primary mb-2" />
            <p className="font-semibold text-foreground">Report submitted</p>
            <p className="text-sm text-muted-foreground mt-1">Our team will review this. Thanks for helping keep the community clean.</p>
            <Button variant="outline" size="sm" onClick={onClose} className="mt-4">Close</Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Report this review</h3>
              <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>

            <div className="space-y-2 mb-4">
              {REASONS.map((r) => (
                <label key={r.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="reason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={() => setReason(r.value)}
                    className="accent-primary"
                  />
                  <span className="text-sm text-foreground">{r.label}</span>
                </label>
              ))}
            </div>

            <Textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Additional details (optional)"
              rows={2}
              maxLength={200}
            />

            {error && <p className="text-xs text-destructive mt-2">{error}</p>}

            <div className="flex gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={onClose} className="flex-1">Cancel</Button>
              <Button size="sm" onClick={handleSubmit} disabled={!reason || loading} className="flex-1">
                {loading ? 'Submitting...' : 'Submit Report'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
