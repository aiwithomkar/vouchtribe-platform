'use client'

import { useEffect, useRef, useState } from 'react'

interface BrandScoreBarProps {
  label: string
  score: number | null
  maxScore?: number
}

export function BrandScoreBar({ label, score, maxScore = 5 }: BrandScoreBarProps) {
  const pct = score ? (score / maxScore) * 100 : 0
  const displayScore = score?.toFixed(1) ?? '-'
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-foreground-body w-28 shrink-0">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
          style={{ width: animated ? `${pct}%` : '0%' }}
        />
      </div>
      <span className="text-xs font-semibold text-foreground w-8 text-right">{displayScore}</span>
    </div>
  )
}
