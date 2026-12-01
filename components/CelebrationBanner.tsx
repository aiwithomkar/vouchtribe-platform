'use client'
import { useState, useEffect } from 'react'
import { Sparkles } from 'lucide-react'
import confetti from 'canvas-confetti'

/**
 * One-time full-access celebration. Gated by role (the dashboard only renders
 * this inside the full-member branch) + a durable localStorage flag, so it fires
 * exactly once ever — not tied to review_count hitting the exact threshold, which
 * would miss admin-approval-while-away and break once a 4th review is written.
 *
 * On the first (and only) showing it also pops a full-screen confetti burst.
 * Renders null on the server and on every visit after the first.
 */
const STORAGE_KEY = 'vt_fullaccess_celebrated'

// Atlas-green + cream multi-origin burst. Synchronous (no timers) so it's robust
// under React StrictMode's dev double-invoke and needs no cleanup; canvas-confetti
// manages and tears down its own canvas.
function fireConfetti() {
  const colors = ['#1F4F35', '#34C759', '#F0EAD8', '#ffffff']
  confetti({ particleCount: 120, spread: 70, startVelocity: 45, origin: { y: 0.6 }, colors })
  confetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0, y: 0.65 }, colors })
  confetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1, y: 0.65 }, colors })
}

export function CelebrationBanner({ title, subtitle }: { title: string; subtitle: string }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEY) === 'true') return

    // Claim the flag IMMEDIATELY — before any confetti — so a refresh, a
    // re-render, or StrictMode's dev double-invoke of this effect can never
    // fire the celebration a second time.
    localStorage.setItem(STORAGE_KEY, 'true')
    setVisible(true)

    // canvas-confetti has no built-in reduced-motion respect, so guard it.
    // Reduced motion: skip the burst but still show the (calm) banner.
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!prefersReduced) fireConfetti()
  }, [])

  if (!visible) return null

  return (
    <div className="animate-fade-up rounded-2xl bg-primary p-6 text-center text-white shadow-[0_8px_32px_rgba(31,79,53,0.18)]">
      <Sparkles size={28} className="mx-auto mb-2 opacity-80" />
      <h2 className="text-lg font-bold mb-1">{title}</h2>
      <p className="text-sm opacity-90">{subtitle}</p>
    </div>
  )
}
