'use client'
import { CheckCircle2, Circle } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { defaultOnboardingChecklistContent, type OnboardingChecklistContent } from '@/lib/content'

interface OnboardingChecklistProps {
  isDmVerified: boolean
  /** Approved + non-removed reviews — the SAME source that gates full_member
   *  (profile.review_count). 'done' must key off this so it means "unlocked". */
  approvedCount: number
  /** Pending (non-removed) reviews — shown only as a hint, never gates. */
  pendingCount?: number
  role: string
  /** Reviews needed to unlock full access (platform_settings.reviews_for_full_access). */
  reviewsRequired?: number
  /** CMS-editable static copy (key 'onboarding_checklist'). Defaults to code copy. */
  content?: OnboardingChecklistContent
}

export function OnboardingChecklist({ isDmVerified, approvedCount, pendingCount = 0, role, reviewsRequired = 3, content = defaultOnboardingChecklistContent }: OnboardingChecklistProps) {
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDismissed(localStorage.getItem('vt_checklist_dismissed') === 'true')
    }, 0)
    return () => window.clearTimeout(id)
  }, [])

  // A creator viewing this checklist has an approved profile (the dashboard
  // requires one), which means admin approval / DM verification already
  // happened. is_dm_verified is a separate optional admin toggle that is NOT
  // set on approval, so it can't be the sole signal — treat any approved
  // creator role as verified.
  const isVerified = isDmVerified || role === 'member' || role === 'full_member'

  // "done" keys off APPROVED reviews only — the same gate as full_member.
  // The dashboard's segmented unlock bar below is THE single progress meter;
  // the checklist no longer repeats the "X of N" count. The pending hint stays
  // because it's information shown nowhere else.
  const pendingHint = pendingCount > 0 ? ` · ${pendingCount} pending` : ''

  // {count} in the reviews step copy is replaced with the live threshold.
  const withCount = (s: string) => s.replace('{count}', String(reviewsRequired))

  const steps = [
    {
      id: 'verify',
      label: content.verify_title,
      description: content.verify_description,
      done: isVerified,
      cta: null,
    },
    {
      id: 'reviews',
      label: withCount(content.reviews_title),
      description: `${withCount(content.reviews_description)}${pendingHint}`,
      done: approvedCount >= reviewsRequired,
      cta: approvedCount < reviewsRequired ? { label: 'Write a review →', href: '/reviews/new' } : null,
    },
  ]

  const completedCount = steps.filter(s => s.done).length
  const allDone = completedCount === steps.length

  if (allDone || dismissed || role === 'full_member' || role === 'admin') return null

  return (
    <div className="journal-paper rounded-[24px] p-6 mb-6">
      <div className="flex items-start justify-between mb-4">
        <h2 className="journal-heading text-xl">{content.heading}</h2>
        <button
          onClick={() => {
            localStorage.setItem('vt_checklist_dismissed', 'true')
            setDismissed(true)
          }}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Dismiss
        </button>
      </div>

      <div className="space-y-4">
        {steps.map((step) => (
          <div key={step.id} className="flex gap-3 rounded-2xl border border-primary/10 bg-white/45 p-3">
            <div className="mt-0.5 shrink-0">
              {step.done
                ? <CheckCircle2 size={18} className="text-primary" />
                : <Circle size={18} className="text-stone-300" />
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${step.done ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                {step.label}
              </p>
              {!step.done && (
                <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
              )}
              {!step.done && step.cta && (
                <Link
                  href={step.cta.href}
                  className="text-xs text-primary hover:underline mt-1 inline-block"
                >
                  {step.cta.label}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
