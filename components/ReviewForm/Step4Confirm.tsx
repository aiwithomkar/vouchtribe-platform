'use client'

import { useState } from 'react'
import { StarRating } from '@/components/StarRating'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { FollowerBadge } from '@/components/FollowerBadge'
import { COLLAB_TYPE_LABELS, RATE_BAND_LABELS, RATING_DIMENSIONS } from '@/types/database'
import type { Step1Data } from './Step1BrandDetails'
import type { Step2Data } from './Step2Ratings'
import type { Step3Data } from './Step3Written'
import type { FollowerBand } from '@/types/database'
import { Shield, AlertTriangle } from 'lucide-react'

interface Step4Props {
  step1: Step1Data
  step2: Step2Data
  step3: Step3Data
  reviewerBand: FollowerBand
  reviewerNiche: string[]
  onSubmit: () => void
  onBack: () => void
  loading: boolean
  /** Error text from a failed submit (400/409/429/500). Empty when none. */
  submitError?: string
}

const ratingKeys: (keyof Step2Data)[] = [
  'rating_pay_timeline',
  'rating_creative_freedom',
  'rating_brief_clarity',
  'rating_communication',
  'rating_overall',
]

export function Step4Confirm({ step1, step2, step3, reviewerBand, reviewerNiche, onSubmit, onBack, loading, submitError }: Step4Props) {
  const [agreed, setAgreed] = useState(false)

  return (
    <div className="space-y-6">
      {/* "You're almost there!" tape accent */}
      <div className="flex justify-end">
        <div className="relative">
          <span aria-hidden className="journal-tape" style={{ position: 'absolute', top: -8, left: -12, width: 72, height: 24, transform: 'rotate(-8deg)' }} />
          <span className="relative text-sm font-medium text-stone-600" style={{ fontFamily: 'Georgia, serif' }}>
            &#x2728; You&apos;re almost there!
          </span>
        </div>
      </div>

      {/* Anonymous preview header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-100">
          <Shield size={18} className="text-stone-500" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">Anonymous preview</h2>
          <p className="text-sm text-muted-foreground">This is how your review will appear. Your identity is never shown.</p>
        </div>
      </div>

      {/* Preview card — the actual review preview */}
      <div className="journal-paper rounded-[24px] p-6 space-y-5">
        {/* Anonymous identity */}
        <div className="flex items-center gap-2">
          <Shield size={16} className="text-primary" />
          <span className="text-sm font-semibold">Verified Creator</span>
          <FollowerBadge followerBand={reviewerBand} niche={reviewerNiche} />
        </div>

        {/* Brand name */}
        <h3 className="journal-heading text-3xl">{step1.brand_name}</h3>

        {/* Collab detail pills */}
        <div className="flex flex-wrap gap-2">
          <Badge>{COLLAB_TYPE_LABELS[step1.collab_type as keyof typeof COLLAB_TYPE_LABELS]}</Badge>
          <Badge variant="outline">{RATE_BAND_LABELS[step1.rate_band as keyof typeof RATE_BAND_LABELS]}</Badge>
          {step1.deliverables.map((d) => (
            <Badge key={d} variant="outline">{d}</Badge>
          ))}
          <Badge variant="outline">
            {new Date(2000, Number(step1.collab_month) - 1).toLocaleString('en', { month: 'short' })} {step1.collab_year}
          </Badge>
        </div>

        {/* Ratings — 3 cols on mobile, 5 on desktop */}
        <div className="grid grid-cols-3 gap-x-6 gap-y-3 sm:grid-cols-5">
          {RATING_DIMENSIONS.map((dim, i) => (
            <div key={dim.key}>
              <p className="text-xs text-muted-foreground mb-1">{dim.label}</p>
              <StarRating value={step2[ratingKeys[i]]} readonly size="sm" tone="journal" />
            </div>
          ))}
        </div>

        {/* Summary text */}
        <p className="text-sm text-foreground leading-relaxed">{step3.experience_summary}</p>

        {/* Would work again */}
        <p className="text-sm">
          <span className="text-muted-foreground">Would work again: </span>
          <span className={
            step3.would_work_again === 'yes' ? 'text-success font-medium' :
            step3.would_work_again === 'no' ? 'text-destructive font-medium' :
            'text-warning font-medium'
          }>
            {step3.would_work_again === 'yes' ? 'Yes' : step3.would_work_again === 'no' ? 'No' : 'Maybe'}
          </span>
        </p>

        {/* Red flags */}
        {step3.contract_red_flags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {step3.contract_red_flags.map((flag) => (
              <span key={flag} className="inline-flex items-center gap-1 rounded-full bg-red-flag-bg px-2.5 py-0.5 text-xs text-red-flag">
                <AlertTriangle size={10} />
                {flag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Privacy reassurance card */}
      <div className="journal-card journal-card-green rounded-[20px] p-4 flex items-center gap-4">
        <div className="journal-icon h-10 w-10 shrink-0">
          <Shield size={18} />
        </div>
        <p className="text-sm text-stone-600">
          Your review helps protect other creators and keeps collaborations transparent.
        </p>
      </div>

      {/* Confirmation checkbox */}
      <label className="journal-card rounded-[20px] bg-white/55 p-4 flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-1 accent-primary"
        />
        <div className="text-sm">
          <p className="font-medium text-foreground">I confirm that:</p>
          <ul className="text-muted-foreground mt-1 space-y-1">
            <li>This review is based on my genuine experience</li>
            <li>I have actually worked with this brand</li>
            <li>My review follows the community guidelines</li>
          </ul>
        </div>
      </label>

      {/* Surfaces ALL submit failures (400 / 409 already-reviewed / 429 / 500).
          Cleared by the parent (setSubmitError('')) at the start of each retry. */}
      {submitError && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <Button variant="outline" onClick={onBack} className="flex-1 border-primary/15 bg-white/60">
          Back
        </Button>
        <Button onClick={onSubmit} disabled={loading || !agreed} className="journal-cta flex-1">
          {loading ? 'Submitting...' : 'Submit Review'}
        </Button>
      </div>
    </div>
  )
}
