'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { X, ArrowRight, Building2, TrendingUp, PenSquare } from 'lucide-react'

const STEPS = [
  {
    icon: Building2,
    title: 'Search and filter brands here',
    description: 'Browse all reviewed brands. Use filters to find brands in your niche.',
    highlight: 'Brand Directory',
  },
  {
    icon: TrendingUp,
    title: 'See what creators like you charge',
    description: 'Rate benchmarks show you what others in your niche and follower band typically earn.',
    highlight: 'Rate Benchmarks',
  },
  {
    icon: PenSquare,
    title: 'Share more experiences to help the community',
    description: 'Every review makes the platform more useful for everyone. Keep reviewing!',
    highlight: 'Write a Review',
  },
]

export function OnboardingWalkthrough() {
  const [step, setStep] = useState(0)
  const [show, setShow] = useState(false)

  useEffect(() => {
    const completed = localStorage.getItem('onboarding_complete')
    if (!completed) setShow(true)
  }, [])

  function dismiss() {
    localStorage.setItem('onboarding_complete', 'true')
    setShow(false)
  }

  function next() {
    if (step < STEPS.length - 1) setStep(step + 1)
    else dismiss()
  }

  if (!show) return null

  const current = STEPS[step]
  const Icon = current.icon

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-card rounded-xl border border-border p-6 w-full max-w-sm mx-4 shadow-xl">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-primary-tint flex items-center justify-center">
              <Icon size={18} className="text-primary" />
            </div>
            <span className="text-xs text-muted-foreground">Step {step + 1} of {STEPS.length}</span>
          </div>
          <button onClick={dismiss} className="text-muted-foreground hover:text-foreground">
            <X size={18} />
          </button>
        </div>

        <h3 className="text-lg font-semibold text-foreground mb-1">{current.title}</h3>
        <p className="text-sm text-muted-foreground mb-6">{current.description}</p>

        {/* Progress dots */}
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {STEPS.map((_, i) => (
              <div key={i} className={`h-1.5 w-6 rounded-full ${i <= step ? 'bg-primary' : 'bg-muted'}`} />
            ))}
          </div>

          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={dismiss}>Skip</Button>
            <Button size="sm" onClick={next}>
              {step < STEPS.length - 1 ? (
                <>Next <ArrowRight size={14} className="ml-1" /></>
              ) : (
                "Let's go!"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
