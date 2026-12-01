'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import type { Brand } from '@/types/database'
import { Bookmark, AlertTriangle, Lock } from 'lucide-react'

function scoreColor(score: number | null): string {
  if (!score) return 'text-muted-foreground'
  if (score >= 4) return 'text-primary'
  if (score >= 3) return 'text-secondary-dark'
  return 'text-red-flag'
}

function brandInitials(name: string): string {
  return name.slice(0, 2).toUpperCase()
}

// Generate tags from brand scores
function brandTags(b: Brand): { label: string; positive: boolean }[] {
  const tags: { label: string; positive: boolean }[] = []
  if (b.avg_pay_timeline && b.avg_pay_timeline >= 4) tags.push({ label: 'Pays on time', positive: true })
  if (b.avg_pay_timeline && b.avg_pay_timeline <= 2) tags.push({ label: 'Late payments', positive: false })
  if (b.avg_creative_freedom && b.avg_creative_freedom >= 4) tags.push({ label: 'Creative freedom', positive: true })
  if (b.avg_communication && b.avg_communication >= 4) tags.push({ label: 'Great comms', positive: true })
  if (b.avg_communication && b.avg_communication <= 2) tags.push({ label: 'Poor comms', positive: false })
  return tags.slice(0, 3)
}

interface BrandCardProps {
  brand: Brand
  isLocked?: boolean
  lockMessage?: string
}

export function BrandCard({ brand, isLocked, lockMessage }: BrandCardProps) {
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  async function toggleBookmark(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    setSaving(true)
    try {
      const res = await fetch('/api/saved-brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brand_id: brand.id }),
      })
      if (res.ok) {
        const data = await res.json()
        setSaved(data.saved)
      }
    } catch { /* ignore */ }
    setSaving(false)
  }

  const tags = brandTags(brand)

  return (
    <Link
      href={`/brands/${brand.slug}`}
      className="glass-atlas block p-5 hover:-translate-y-0.5 hover:border-emerald-200/40 transition-all duration-200 relative"
      style={{ boxShadow: '0 8px 32px rgba(225, 29, 72, 0.04)' }}
    >
      {/* Top row: initials + name + category + bookmark */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-emerald-50 text-[#163827] border border-emerald-100 flex items-center justify-center text-sm font-bold shrink-0">
            {brandInitials(brand.name)}
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-sm leading-tight">{brand.name}</h3>
            {brand.category && (
              <span className="text-xs text-muted-foreground">{brand.category}</span>
            )}
          </div>
        </div>
        <button
          onClick={toggleBookmark}
          disabled={saving}
          className="text-border hover:text-secondary transition-colors duration-150 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          title={saved ? 'Remove bookmark' : 'Bookmark brand'}
        >
          <Bookmark size={20} className={saved ? 'fill-secondary text-secondary' : ''} />
        </button>
      </div>

      {/* Score + stats - hidden when locked */}
      {isLocked ? (
        <div className="flex items-center gap-1.5 mt-2 mb-3">
          <Lock size={12} className="text-stone-400 shrink-0" />
          <span className="text-xs text-stone-400">
            {lockMessage ?? 'Apply to access creator reviews'}
          </span>
        </div>
      ) : (brand.total_reviews ?? 0) > 0 ? (
        <>
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-baseline gap-1">
              <span className={`text-2xl font-bold ${scoreColor(brand.avg_overall)}`}>
                {brand.avg_overall?.toFixed(1) ?? '-'}
              </span>
              <span className="text-xs text-muted-foreground">/5</span>
            </div>
            {Boolean((brand as unknown as Record<string, unknown>).is_improving) && (
              <span className="text-xs text-primary font-medium flex items-center gap-0.5">↑ Improving</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            {brand.total_reviews} {brand.total_reviews === 1 ? 'review' : 'reviews'}
            {brand.would_work_again_pct != null && ` · ${brand.would_work_again_pct.toFixed(0)}% would work again`}
          </p>
        </>
      ) : (
        <span className="text-xs text-stone-400 mt-2 mb-3 block">No reviews yet</span>
      )}

      {/* Tags — only shown to unlocked viewers; tags are derived from rating
          data and must not leak to logged-out or locked visitors */}
      {!isLocked && tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {tags.map((tag) => (
            <span
              key={tag.label}
              className={`text-xs px-2 py-0.5 rounded-full ${
                tag.positive ? 'bg-primary-tint text-primary' : 'bg-red-flag-bg text-red-flag'
              }`}
            >
              {tag.label}
            </span>
          ))}
        </div>
      )}

      {/* Red flag bar — only shown to unlocked viewers; is_red_flagged is a
          review-derived signal and must not leak to logged-out or locked visitors */}
      {!isLocked && brand.is_red_flagged && (
        <div className="flex items-center gap-1.5 bg-red-flag-bg rounded px-2 py-1.5 text-xs text-red-flag">
          <AlertTriangle size={14} />
          Flagged for payment issues
        </div>
      )}
    </Link>
  )
}
