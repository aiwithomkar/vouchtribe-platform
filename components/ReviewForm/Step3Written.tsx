'use client'

import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { EvidenceUpload } from '@/components/EvidenceUpload'
import { CONTRACT_RED_FLAG_OPTIONS } from '@/types/database'
import type { WouldWorkAgain } from '@/types/database'
import { ThumbsUp, ThumbsDown, HelpCircle } from 'lucide-react'

export interface Step3Data {
  would_work_again: WouldWorkAgain | ''
  experience_summary: string
  contract_red_flags: string[]
  evidence_urls: string[]
}

interface Step3Props {
  data: Step3Data
  onChange: (data: Step3Data) => void
  onNext: () => void
  onBack: () => void
}

export function Step3Written({ data, onChange, onNext, onBack }: Step3Props) {
  const summaryLen = data.experience_summary.length
  const canProceed = data.would_work_again && summaryLen >= 50 && summaryLen <= 500

  return (
    <div className="space-y-6">
      <div>
        <h2 className="journal-heading text-3xl md:text-4xl">Step 3: Your Experience</h2>
        <p className="text-sm text-muted-foreground mt-1">Tell others what working with this brand was really like.</p>
      </div>

      {/* Would work again */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-foreground">Would you work with them again?</label>
        <div className="flex gap-3">
          {([
            { value: 'yes', label: 'Yes', icon: ThumbsUp, color: 'text-success border-success bg-emerald-50 shadow-sm' },
            { value: 'maybe', label: 'Maybe', icon: HelpCircle, color: 'text-warning border-warning bg-amber-50 shadow-sm' },
            { value: 'no', label: 'No', icon: ThumbsDown, color: 'text-destructive border-destructive bg-red-50 shadow-sm' },
          ] as const).map(({ value, label, icon: Icon, color }) => (
            <button
              key={value}
              type="button"
              onClick={() => onChange({ ...data, would_work_again: value })}
              className={`flex-1 flex items-center justify-center gap-2 rounded-2xl border py-4 text-sm font-semibold transition-all cursor-pointer ${
                data.would_work_again === value ? color : 'border-primary/15 bg-white/50 text-muted-foreground hover:border-primary/30 hover:bg-white'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Experience summary */}
      <div>
        <Textarea
          id="experience_summary"
          label="Experience Summary"
          placeholder="Describe your collaboration experience. What went well? What could have been better? Be specific - your review helps other creators make informed decisions."
          value={data.experience_summary}
          onChange={(e) => onChange({ ...data, experience_summary: e.target.value })}
          rows={5}
          maxLength={500}
          required
          className="journal-input min-h-44 rounded-2xl"
        />
        <div className="flex justify-between text-xs mt-1">
          <span className={summaryLen < 50 ? 'text-destructive' : 'text-muted-foreground'}>
            {summaryLen < 50 ? `${50 - summaryLen} more characters needed` : 'Looks good'}
          </span>
          <span className="text-muted-foreground">{summaryLen}/500</span>
        </div>
      </div>

      {/* Contract red flags */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-foreground">Contract Red Flags (optional)</label>
        <p className="text-xs text-muted-foreground">Did you notice any concerning contract clauses?</p>
        <div className="flex flex-wrap gap-2">
          {CONTRACT_RED_FLAG_OPTIONS.map((flag) => (
            <button
              key={flag}
              type="button"
              onClick={() =>
                onChange({
                  ...data,
                  contract_red_flags: data.contract_red_flags.includes(flag)
                    ? data.contract_red_flags.filter((f) => f !== flag)
                    : [...data.contract_red_flags, flag],
                })
              }
              className={`rounded-full px-3.5 py-2 text-sm border transition-colors cursor-pointer ${
                data.contract_red_flags.includes(flag)
                  ? 'bg-red-flag-bg text-red-flag border-red-flag'
                  : 'border-primary/15 bg-white/50 text-muted-foreground hover:border-red-flag/30 hover:bg-white'
              }`}
            >
              {flag}
            </button>
          ))}
        </div>
      </div>

      {/* Evidence upload */}
      <EvidenceUpload
        urls={data.evidence_urls}
        onChange={(urls) => onChange({ ...data, evidence_urls: urls })}
      />

      <div className="flex gap-3 pt-4">
        <Button variant="outline" onClick={onBack} className="flex-1 border-primary/15 bg-white/60">
          Back
        </Button>
        <Button onClick={onNext} disabled={!canProceed} className="journal-cta flex-1">
          Preview Review
        </Button>
      </div>
    </div>
  )
}
