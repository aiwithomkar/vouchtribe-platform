'use client'

import { useEffect, useState } from 'react'
import { Lock } from 'lucide-react'

interface ProgressGateProps {
  reviewCount: number
  required?: number
}

export function ProgressGate({ reviewCount, required = 3 }: ProgressGateProps) {
  const unlocked = reviewCount >= required
  const pct = Math.min((reviewCount / required) * 100, 100)
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    setTimeout(() => setAnimated(true), 100)
  }, [])

  if (unlocked) return null

  return (
    <div className="journal-paper rounded-[24px] p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="journal-icon h-11 w-11">
          <Lock size={20} />
        </div>
        <h3 className="journal-heading text-xl">Submit {required} reviews to unlock full access</h3>
      </div>
      <div className="h-2 w-full rounded-full border border-primary/15 bg-white/70 mb-2">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
          style={{ width: animated ? `${pct}%` : '0%' }}
        />
      </div>
      <p className="text-xs text-muted-foreground">{reviewCount} of {required} reviews</p>
    </div>
  )
}
