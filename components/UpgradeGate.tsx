'use client'

import { useEffect } from 'react'
import { Lock, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import { analytics } from '@/lib/analytics'

interface UpgradeGateProps {
  locked: boolean
  /** A short, stable identifier for which feature is gated, e.g. "rate_benchmarks". */
  feature?: string
  message: string
  ctaText: string
  ctaUrl: string
  blurContent?: boolean
  children: React.ReactNode
}

export function UpgradeGate({ locked, feature, message, ctaText, ctaUrl, blurContent = false, children }: UpgradeGateProps) {
  // Fire impression event whenever the gate becomes visible. We key on
  // `locked + feature` so unlocking + relocking re-fires (rare, but correct).
  useEffect(() => {
    if (locked) analytics.upgradeGateShown(feature ?? 'unknown')
  }, [locked, feature])

  if (!locked) return <>{children}</>

  if (blurContent) {
    return (
      <div className="relative">
        {/* Blurred content behind */}
        <div className="pointer-events-none select-none" style={{ filter: 'blur(6px)' }} aria-hidden>
          {children}
        </div>

        {/* Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-sm rounded-xl">
          <div className="glass p-6 md:p-8 text-center max-w-sm mx-4">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-tint">
              <Lock size={22} className="text-primary" />
            </div>
            <p className="text-sm text-foreground-body mb-4">{message}</p>
            {ctaUrl ? (
              <Link href={ctaUrl}><Button size="sm"><Sparkles size={14} className="mr-1.5" />{ctaText}</Button></Link>
            ) : (
              <Button size="sm" disabled><Sparkles size={14} className="mr-1.5" />{ctaText} - Coming Soon</Button>
            )}
          </div>
        </div>
      </div>
    )
  }

  // No blur - just the gate card
  return (
    <div className="glass p-6 md:p-8 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-tint">
        <Lock size={22} className="text-primary" />
      </div>
      <p className="text-sm text-foreground-body mb-4">{message}</p>
      {ctaUrl ? (
        <Link href={ctaUrl}><Button size="sm"><Sparkles size={14} className="mr-1.5" />{ctaText}</Button></Link>
      ) : (
        <Button size="sm" disabled><Sparkles size={14} className="mr-1.5" />{ctaText} - Coming Soon</Button>
      )}
    </div>
  )
}

/** Small Pro badge for dashboard cards */
export function ProBadge() {
  return (
    <span className="inline-flex items-center gap-0.5 rounded-full bg-primary-tint px-2 py-0.5 text-[10px] font-semibold text-primary uppercase tracking-wider">
      <Sparkles size={9} /> Pro
    </span>
  )
}
