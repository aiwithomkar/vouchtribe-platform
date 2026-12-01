'use client'

import * as RadixSelect from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Atlas Select.
 *
 * Wraps Radix Select with the same prop API the codebase already uses for
 * the previous native-`<select>` implementation, so all 11 call sites work
 * unchanged. The key compat trick: Radix exposes `onValueChange: (string) => void`
 * but call sites pass `onChange={(e) => setX(e.target.value)}` (event shape).
 * We synthesize a fake event so the call sites don't need to be touched.
 *
 * Design tokens MUST stay in lockstep with components/ui/Input.tsx - both
 * components share one Atlas baseline so they read as a coherent set in any
 * form. If you tweak this trigger's classes, mirror the change in Input.
 */
interface SelectOption {
  value: string
  label: string
}

interface SelectProps {
  label?: string
  error?: string
  options: SelectOption[]
  placeholder?: string
  value?: string
  /**
   * Event-shape onChange for compat with native-`<select>` call sites.
   * Receives `{ target: { value } }` (not the full DOM event - only the
   * value matters in every existing usage).
   */
  onChange?: (e: { target: { value: string } }) => void
  className?: string
  id?: string
  disabled?: boolean
  name?: string
  required?: boolean
}

export function Select({
  label,
  error,
  options,
  placeholder,
  value,
  onChange,
  className,
  id,
  disabled,
  name,
  required,
}: SelectProps) {
  // Radix doesn't accept '' as a valid item value (reserved for "no selection"
  // / placeholder state). Convert empty value to undefined for the Root, and
  // skip the empty-string option from the items list.
  const normalizedValue = value && value !== '' ? value : undefined
  const visibleOptions = options.filter((o) => o.value !== '')

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-stone-700">
          {label}
        </label>
      )}

      <RadixSelect.Root
        value={normalizedValue}
        onValueChange={(v) => onChange?.({ target: { value: v } })}
        disabled={disabled}
        name={name}
        required={required}
      >
        <RadixSelect.Trigger
          id={id}
          className={cn(
            // Match components/ui/Input.tsx baseline 1:1 so Input + Select
            // read as one component family. Plus a flex layout for the
            // chevron icon at the right edge.
            // text-base on mobile (16px) prevents iOS auto-zoom on focus;
            // sm:text-sm restores the 14px desktop size unchanged.
            'w-full h-12 rounded-xl border border-stone-200 bg-stone-50 px-4 text-base sm:text-sm text-stone-900 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all duration-200',
            'flex items-center justify-between gap-2',
            'data-[placeholder]:text-stone-400',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'hover:border-stone-300',
            error && 'border-red-500',
            className
          )}
          aria-label={label ?? placeholder}
        >
          <RadixSelect.Value placeholder={placeholder} />
          <RadixSelect.Icon asChild>
            <ChevronDown size={16} className="text-stone-400 shrink-0" />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>

        {/* Portal escapes overflow:hidden ancestors (modals, glass cards
            with overflow-hidden, etc.) - without it, the dropdown gets
            clipped inside admin modals. */}
        <RadixSelect.Portal>
          <RadixSelect.Content
            position="popper"
            sideOffset={4}
            className={cn(
              'z-50 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-lg',
              'min-w-[var(--radix-select-trigger-width)] max-h-60',
              // Subtle entrance animation. The data-state attribute
              // selectors are inert if the utilities aren't present
              // (graceful degradation - opens without animation).
              'data-[state=open]:animate-in data-[state=closed]:animate-out',
              'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
              'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95'
            )}
          >
            <RadixSelect.Viewport className="p-1">
              {visibleOptions.map((opt) => (
                <RadixSelect.Item
                  key={opt.value}
                  value={opt.value}
                  className={cn(
                    'relative flex items-center justify-between gap-2',
                    'px-3 py-2.5 rounded-lg text-sm text-stone-900 cursor-pointer outline-none',
                    'data-[highlighted]:bg-stone-100',
                    'data-[state=checked]:font-medium',
                    'data-[disabled]:opacity-50 data-[disabled]:pointer-events-none'
                  )}
                >
                  <RadixSelect.ItemText>{opt.label}</RadixSelect.ItemText>
                  <RadixSelect.ItemIndicator asChild>
                    <Check size={14} className="text-primary shrink-0" />
                  </RadixSelect.ItemIndicator>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
