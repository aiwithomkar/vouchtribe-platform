'use client'

import { useRef, type ReactNode, type MouseEvent, type CSSProperties } from 'react'

interface GlowCardProps {
  children: ReactNode
  className?: string
  /** Passed through to the wrapper (e.g. staggered animation-delay). */
  style?: CSSProperties
}

export function GlowCard({ children, className = '', style }: GlowCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  function handleMouseMove(e: MouseEvent) {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--glow-x', `${e.clientX - rect.left}px`)
    el.style.setProperty('--glow-y', `${e.clientY - rect.top}px`)
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`glow-card ${className}`}
      style={style}
    >
      {children}
    </div>
  )
}
