'use client'
import { BackLink } from "@/components/BackLink"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Step1BrandDetails, type Step1Data } from '@/components/ReviewForm/Step1BrandDetails'
import { Step2Ratings, type Step2Data } from '@/components/ReviewForm/Step2Ratings'
import { Step3Written, type Step3Data } from '@/components/ReviewForm/Step3Written'
import { Step4Confirm } from '@/components/ReviewForm/Step4Confirm'
import { CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { analytics } from '@/lib/analytics'

export default function NewReviewPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [profileLoading, setProfileLoading] = useState(true)

  const [step1, setStep1] = useState<Step1Data>({
    brand_name: '',
    brand_id: '',
    collab_platform: '',
    followers_at_collab: '',
    collab_source: '',
    collab_type: '',
    rate_band: '',
    deliverables: [],
    collab_month: '',
    collab_year: '',
  })

  const [step2, setStep2] = useState<Step2Data>({
    rating_pay_timeline: 0,
    rating_creative_freedom: 0,
    rating_brief_clarity: 0,
    rating_communication: 0,
    rating_overall: 0,
  })

  const [step3, setStep3] = useState<Step3Data>({
    would_work_again: '',
    experience_summary: '',
    contract_red_flags: [],
    evidence_urls: [],
  })

  // Reviewer data - fetched from profile on mount
  const [reviewerBand, setReviewerBand] = useState<'5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus'>('10k_50k')
  const [reviewerNiche, setReviewerNiche] = useState<string[]>(['Lifestyle'])
  const [submitError, setSubmitError] = useState('')

  // Fetch profile on mount - gates access to full_member / admin only
  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.replace('/login'); return }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role, follower_band, niche')
        .eq('id', user.id)
        .single()

      const role = profile?.role ?? ''
      // brand_rep users belong in their own portal, not here
      if (role === 'brand_rep') {
        router.replace('/brand-portal/dashboard')
        return
      }
      // member, full_member, admin can all submit reviews

      if (profile?.follower_band) setReviewerBand(profile.follower_band)
      if (profile?.niche?.length) setReviewerNiche(profile.niche)
      setProfileLoading(false)
    }
    loadProfile()
  }, [router])

  async function handleSubmit() {
    setLoading(true)
    setSubmitError('')

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand_id: step1.brand_id || undefined,
          brand_name: step1.brand_name,
          collab_platform: step1.collab_platform,
          followers_at_collab: step1.followers_at_collab || null,
          collab_source: step1.collab_source || null,
          collab_type: step1.collab_type,
          collab_month: step1.collab_month,
          collab_year: step1.collab_year,
          deliverables: step1.deliverables,
          rate_band: step1.rate_band,
          ...step2,
          would_work_again: step3.would_work_again,
          experience_summary: step3.experience_summary,
          contract_red_flags: step3.contract_red_flags,
          evidence_urls: step3.evidence_urls,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to submit review')
      }

      // Conversion event - only on success.
      analytics.reviewSubmitted(step1.brand_name, step2.rating_overall)
      setSubmitted(true)
      // Scroll to top so the user sees the confirmation, not stranded mid-page (mobile).
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  // Advance/return between steps and scroll to top so each step starts at the
  // top of the viewport (otherwise mobile users land mid-page after a tap).
  function goToStep(n: number) {
    setStep(n)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
  }

  if (profileLoading) return null

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="journal-paper rounded-[28px] px-6 py-10 text-center space-y-3">
          <CheckCircle size={40} className="text-primary mx-auto" />
          <h3 className="journal-heading text-2xl">Review submitted</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            We&apos;ll publish it within 24 hours after a quick check. Thank you for making the creator community safer.
          </p>
          <Link href="/dashboard" className="text-sm text-primary hover:underline">
            Back to dashboard →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <BackLink href="/dashboard" label="Back to dashboard" />
      {/* Step indicator */}
      <div className="mb-8 flex flex-wrap items-center gap-3 md:justify-center">
        {['Brand Details', 'Ratings', 'Your Experience', 'Preview'].map((label, i) => (
          <div key={label} className="flex items-center gap-3">
            <div className={`journal-progress-step flex h-11 w-11 items-center justify-center rounded-full border text-sm font-semibold transition-all ${
              step > i + 1 ? 'border-green-500 bg-green-500 text-white' :
              step === i + 1 ? 'border-primary bg-primary text-primary-foreground' :
              'border-stone-200 bg-white/60 text-stone-400'
            }`}>
              {step > i + 1 ? <CheckCircle size={16} /> : i + 1}
            </div>
            <span className={`text-sm hidden sm:inline ${step === i + 1 ? 'text-foreground font-semibold' : 'text-muted-foreground'}`}>
              {label}
            </span>
            {i < 3 && <div className="hidden h-px w-14 bg-primary/25 sm:block" />}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="journal-paper relative overflow-hidden rounded-[30px] p-5 md:p-8 lg:p-10">
        <span aria-hidden className="journal-tape sage -left-5 top-6" />
        <span aria-hidden className="journal-scribble right-10 top-10 hidden text-3xl md:block">⌁</span>
        {step === 1 && (
          <Step1BrandDetails data={step1} onChange={setStep1} onNext={() => goToStep(2)} />
        )}
        {step === 2 && (
          <Step2Ratings data={step2} onChange={setStep2} onNext={() => goToStep(3)} onBack={() => goToStep(1)} />
        )}
        {step === 3 && (
          <Step3Written data={step3} onChange={setStep3} onNext={() => goToStep(4)} onBack={() => goToStep(2)} />
        )}
        {step === 4 && (
          <Step4Confirm
            step1={step1}
            step2={step2}
            step3={step3}
            reviewerBand={reviewerBand}
            reviewerNiche={reviewerNiche}
            onSubmit={handleSubmit}
            onBack={() => goToStep(3)}
            loading={loading}
            submitError={submitError}
          />
        )}
      </div>
    </div>
  )
}
