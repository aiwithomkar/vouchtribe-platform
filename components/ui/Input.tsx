import { cn } from '@/lib/utils'
import { type InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, className, id, ...props }: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-stone-700">
          {label}
        </label>
      )}
      <input
        id={id}
        className={cn(
          // Atlas form-control baseline. Identical token set is used by
          // components/ui/Select.tsx so Input + Select read as one design
          // system. Any change here MUST land in Select.tsx the same turn.
          // text-base on mobile (16px) prevents iOS auto-zoom on focus;
          // sm:text-sm restores the 14px desktop size unchanged.
          'w-full h-12 rounded-xl border border-stone-200 bg-stone-50 px-4 text-base sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all duration-200',
          error && 'border-red-500',
          className
        )}
        {...props}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
