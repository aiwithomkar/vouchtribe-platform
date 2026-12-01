'use client'

import { StarRating } from '@/components/StarRating'
import { Button } from '@/components/ui/Button'
import { RATING_DIMENSIONS } from '@/types/database'
import { CalendarDays, FileText, MessageSquare, Paintbrush, Star } from 'lucide-react'

export interface Step2Data {
  rating_pay_timeline: number
  rating_creative_freedom: number
  rating_brief_clarity: number
  rating_communication: number
  rating_overall: number
}

interface Step2Props {
  data: Step2Data
  onChange: (data: Step2Data) => void
  onNext: () => void
  onBack: () => void
}

const ratingKeys: (keyof Step2Data)[] = [
  'rating_pay_timeline',
  'rating_creative_freedom',
  'rating_brief_clarity',
  'rating_communication',
  'rating_overall',
]

const ratingStyle = [
  { icon: CalendarDays, card: 'journal-card-green', iconClass: '' },
  { icon: Paintbrush, card: 'journal-card-amber', iconClass: 'journal-icon-amber' },
  { icon: FileText, card: 'journal-card-rose', iconClass: 'journal-icon-rose' },
  { icon: MessageSquare, card: 'journal-card-green', iconClass: '' },
  { icon: Star, card: 'journal-card-amber', iconClass: 'journal-icon-amber' },
]

export function Step2Ratings({ data, onChange, onNext, onBack }: Step2Props) {
  const allRated = ratingKeys.every((key) => data[key] > 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="journal-heading text-3xl md:text-4xl">Step 2: Rate Your Experience</h2>
        <p className="text-sm text-muted-foreground mt-1">Rate each aspect of the collaboration from 1 to 5 stars.</p>
      </div>

      <div className="space-y-4">
        {RATING_DIMENSIONS.map((dim, i) => (
          <div key={dim.key} className={`journal-card ${ratingStyle[i].card} relative overflow-hidden rounded-2xl p-4 md:p-5`}>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                <div className={`journal-icon h-16 w-16 shrink-0 ${ratingStyle[i].iconClass}`}>
                  {(() => {
                    const Icon = ratingStyle[i].icon
                    return <Icon size={26} />
                  })()}
                </div>
                <div className="min-w-0 border-l border-dashed border-primary/20 pl-4">
                  <p className="journal-heading text-2xl">{dim.label}</p>
                  <p className="text-sm text-muted-foreground">{dim.description}</p>
                </div>
              </div>
              <div className="md:pl-4">
                <StarRating
                  value={data[ratingKeys[i]]}
                  onChange={(val) => onChange({ ...data, [ratingKeys[i]]: val })}
                  size="lg"
                  tone="journal"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 pt-4">
        <Button variant="outline" onClick={onBack} className="flex-1 border-primary/15 bg-white/60">
          Back
        </Button>
        <Button onClick={onNext} disabled={!allRated} className="journal-cta flex-1">
          Continue to Review
        </Button>
      </div>
    </div>
  )
}
