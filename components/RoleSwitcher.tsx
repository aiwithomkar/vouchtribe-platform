'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import { cn } from '@/lib/utils'
import { Building2, ChevronRight } from 'lucide-react'

/**
 * Pill toggle for users with dual access (creator + approved brand claim).
 * Detects active mode from URL path - no state to manage.
 */
export function RoleSwitcher() {
  const { hasDualAccess, brandClaim } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  if (!hasDualAccess) return null

  const isBrandMode = pathname.startsWith('/brand-portal')

  return (
    <div
      className="flex items-center rounded-full p-0.5 border border-black/[0.06]"
      style={{
        background: 'rgba(255,255,255,0.6)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      <button
        onClick={() => !isBrandMode ? null : router.push('/dashboard')}
        className={cn(
          'px-3 py-1 text-xs font-medium rounded-full transition-all duration-200 whitespace-nowrap cursor-pointer',
          !isBrandMode
            ? 'bg-primary text-white shadow-sm'
            : 'text-gray-500 hover:text-gray-700'
        )}
      >
        Creator
      </button>
      <button
        onClick={() => isBrandMode ? null : router.push('/brand-portal/dashboard')}
        className={cn(
          'px-3 py-1 text-xs font-medium rounded-full transition-all duration-200 whitespace-nowrap cursor-pointer',
          isBrandMode
            ? 'bg-primary text-white shadow-sm'
            : 'text-gray-500 hover:text-gray-700'
        )}
      >
        {brandClaim?.brandName ?? 'Brand'}
      </button>
    </div>
  )
}

/**
 * Contextual banner for the creator dashboard - "Switch to Brand Portal"
 */
export function SwitchToBrandBanner({ variant = 'default' }: { variant?: 'default' | 'journal' }) {
  const { hasDualAccess, brandClaim } = useAuth()
  const router = useRouter()

  if (!hasDualAccess || !brandClaim) return null

  if (variant === 'journal') {
    return (
      <button
        onClick={() => router.push('/brand-portal/dashboard')}
        className="journal-card group flex w-full items-center gap-4 rounded-[24px] p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-24px_rgba(37,48,34,0.38)]"
      >
        <span className="journal-icon flex h-16 w-16 shrink-0 items-center justify-center rounded-full">
          <Building2 size={30} strokeWidth={1.8} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold text-foreground">
            You also manage <span className="font-bold text-primary">{brandClaim.brandName}</span>
          </span>
          <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-primary">
            Switch to Brand Portal <span aria-hidden>→</span>
          </span>
        </span>
        <ChevronRight size={28} className="shrink-0 text-stone-900 transition-transform group-hover:translate-x-1" />
      </button>
    )
  }

  return (
    <button
      onClick={() => router.push('/brand-portal/dashboard')}
      className="w-full rounded-lg border border-primary/20 bg-primary-tint p-4 flex items-center justify-between hover:border-primary/40 transition-colors duration-150 cursor-pointer text-left"
    >
      <div>
        <p className="text-sm font-medium text-foreground">
          You also manage <span className="font-bold text-primary">{brandClaim.brandName}</span>
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">Switch to Brand Portal →</p>
      </div>
      <span className="text-primary text-lg">→</span>
    </button>
  )
}

/**
 * Contextual link for the brand dashboard - "Switch to Creator Dashboard"
 */
export function SwitchToCreatorBanner() {
  const { hasDualAccess } = useAuth()
  const router = useRouter()

  if (!hasDualAccess) return null

  return (
    <button
      onClick={() => router.push('/dashboard')}
      className="w-full rounded-lg border border-primary/20 bg-primary-tint p-4 flex items-center justify-between hover:border-primary/40 transition-colors duration-150 cursor-pointer text-left"
    >
      <div>
        <p className="text-sm font-medium text-foreground">Switch to Creator Dashboard</p>
        <p className="text-xs text-muted-foreground mt-0.5">Back to your creator tools →</p>
      </div>
      <span className="text-primary text-lg">→</span>
    </button>
  )
}
