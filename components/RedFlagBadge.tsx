import { AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RedFlagBadgeProps {
  className?: string
  showLabel?: boolean
}

export function RedFlagBadge({ className, showLabel = true }: RedFlagBadgeProps) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full bg-red-flag-bg px-2.5 py-0.5 text-xs font-medium text-red-flag', className)}>
      <AlertTriangle size={12} />
      {showLabel && 'Red Flag'}
    </span>
  )
}
