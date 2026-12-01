'use client'

import { cn } from '@/lib/utils'
import { Star } from 'lucide-react'
import { useState } from 'react'

interface StarRatingProps {
  value: number
  onChange?: (value: number) => void
  readonly?: boolean
  size?: 'sm' | 'md' | 'lg'
  label?: string
  description?: string
  tone?: 'default' | 'journal' | 'forest'
}

const sizeMap = { sm: 14, md: 20, lg: 28 }

export function StarRating({ value, onChange, readonly = false, size = 'md', label, description, tone = 'default' }: StarRatingProps) {
  const [hover, setHover] = useState(0)
  const iconSize = sizeMap[size]
  const normalizedValue = Number.isFinite(value) ? Math.max(0, Math.min(5, value)) : 0
  const filledClass = tone === 'forest' ? 'fill-primary text-primary' : tone === 'journal' ? 'fill-amber-300 text-amber-300' : 'fill-secondary text-secondary'
  const emptyClass = tone === 'forest' ? 'fill-none text-stone-200' : tone === 'journal' ? 'fill-none text-amber-200' : 'fill-none text-gray-200'

  return (
    <div>
      {label && <p className="text-sm font-medium text-foreground">{label}</p>}
      {description && <p className="text-xs text-muted-foreground mb-1">{description}</p>}
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={readonly}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => !readonly && setHover(star)}
            onMouseLeave={() => !readonly && setHover(0)}
            className={cn(
              'transition-colors',
              readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'
            )}
          >
            <Star
              size={iconSize}
              className={cn(
                'transition-colors',
                (hover || normalizedValue) >= star
                  ? filledClass
                  : emptyClass
              )}
            />
          </button>
        ))}
        {readonly && (
          <span className="ml-1.5 text-sm font-medium text-muted-foreground">
            {normalizedValue.toFixed(1)}
          </span>
        )}
      </div>
    </div>
  )
}
