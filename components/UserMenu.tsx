'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ChevronDown, LogOut } from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

/**
 * UserMenu - pinned to the bottom of admin and brand-portal sidebars.
 *
 * Shows user identity, optional role-switch links, and a log-out button.
 *
 * Theming:
 *   - "dark":   admin sidebar (#0A0A0A background) - light text on dark surface
 *   - "light":  brand-portal sidebar (cream/white) - dark text on light surface
 *
 * The "Switch role" disclosure only renders when there's actually somewhere to
 * switch to. We compute that from useAuth():
 *   - role === 'admin' AND has approved brandClaim → can switch to /brand-portal
 *   - role === 'admin' AND… we deliberately do NOT offer "creator dashboard" for
 *     admins, since admins don't have a creator profile (role is single-valued
 *     in `profiles`). Future: extend if we ever support multi-role profiles.
 *   - On brand-portal: the user is a creator with a brandClaim, so they can
 *     switch back to /dashboard.
 *
 * If the only option is "View site" (already shown elsewhere in both sidebars),
 * we hide the "Switch role" group entirely - empty disclosures train users to
 * ignore them.
 */
export interface UserMenuProps {
  theme: 'dark' | 'light'
  /**
   * What context the user is currently in. Drives which switch targets we
   * offer (we never offer the user the context they're already in).
   */
  context: 'admin' | 'brand-portal'
}

export function UserMenu({ theme, context }: UserMenuProps) {
  const { user, role, brandClaim } = useAuth()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  // Compute role-switch targets for the *current* context.
  const targets: { href: string; label: string }[] = []
  if (context === 'admin') {
    // Admin can hop to brand portal if they also rep a brand.
    if (brandClaim) {
      targets.push({ href: '/brand-portal/dashboard', label: `Switch to ${brandClaim.brandName} portal` })
    }
  } else if (context === 'brand-portal') {
    // Brand portal user (a creator with a claim) can hop back to creator dashboard.
    if (role === 'member' || role === 'full_member') {
      targets.push({ href: '/dashboard', label: 'Switch to Creator dashboard' })
    }
    // If the same user is also an admin (rare - would require admin role),
    // they could go to admin too. role is single-valued, so this branch is
    // unreachable in current schema; documenting for future.
  }

  async function handleLogout() {
    if (signingOut) return
    setSigningOut(true)
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      router.push('/login')
      router.refresh()
    } catch {
      // Even if signOut throws, still try to navigate - better to land on login
      // than to leave the user stuck in a half-authenticated UI.
      router.push('/login')
    }
  }

  // Theme tokens - kept here so the component renders correctly inside either
  // the dark admin sidebar or the cream brand-portal sidebar without prop drilling.
  const dark = theme === 'dark'
  const t = {
    border: dark ? 'border-white/[0.08]' : 'border-border',
    avatarBg: dark ? 'bg-emerald-900/40 text-emerald-200' : 'bg-emerald-100 text-[#1F4F35]',
    primaryText: dark ? 'text-white' : 'text-foreground',
    mutedText: dark ? 'text-stone-400' : 'text-muted-foreground',
    rowHover: dark ? 'hover:bg-white/5 text-stone-300 hover:text-white' : 'hover:bg-muted text-muted-foreground hover:text-foreground',
    logoutText: dark ? 'text-red-400 hover:text-red-300 hover:bg-red-500/10' : 'text-red-600 hover:bg-red-50',
  }

  const roleLabel = context === 'admin' ? 'Admin' : (brandClaim?.brandName ?? 'Brand portal')
  const initial = user?.email?.[0]?.toUpperCase() ?? '?'

  return (
    <div className={cn('border-t p-3', t.border)}>
      {/* Identity row */}
      <div className="flex items-center gap-3 px-1 mb-2">
        <div className={cn('w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold shrink-0', t.avatarBg)}>
          {initial}
        </div>
        <div className="min-w-0 flex-1">
          <p className={cn('text-xs font-medium truncate', t.primaryText)}>{user?.email ?? 'Signed in'}</p>
          <p className={cn('text-[10px] uppercase tracking-wider', t.mutedText)}>{roleLabel}</p>
        </div>
      </div>

      {/* Switch role - only render when we actually have targets */}
      {targets.length > 0 && (
        <div className="mb-1">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className={cn(
              'w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors',
              t.rowHover
            )}
          >
            <span>Switch role</span>
            <ChevronDown size={14} className={cn('transition-transform', open && 'rotate-180')} />
          </button>
          {open && (
            <div className="mt-1 space-y-0.5">
              {targets.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'block px-6 py-2 text-xs rounded-lg transition-colors',
                    t.rowHover
                  )}
                >
                  {label}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Log out - always shown */}
      <button
        type="button"
        onClick={handleLogout}
        disabled={signingOut}
        className={cn(
          'w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors disabled:opacity-50',
          t.logoutText
        )}
      >
        <LogOut size={14} />
        {signingOut ? 'Signing out…' : 'Log out'}
      </button>
    </div>
  )
}
