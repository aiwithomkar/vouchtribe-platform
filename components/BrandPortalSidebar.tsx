'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { BarChart3, MessageSquare, Settings, LayoutDashboard, ExternalLink } from 'lucide-react'
import { UserMenu } from '@/components/UserMenu'

const navLinks = [
  { href: '/brand-portal/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/brand-portal/reviews', label: 'Reviews', icon: MessageSquare },
  { href: '/brand-portal/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/brand-portal/settings', label: 'Settings', icon: Settings },
]

interface BrandPortalSidebarProps {
  brandSlug: string | null
  brandName: string | null
}

export function BrandPortalSidebar({ brandSlug, brandName }: BrandPortalSidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="w-56 border-r border-border bg-card flex flex-col shrink-0 sticky top-0 h-screen">
      <div className="p-4 border-b border-border flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-tint text-sm font-bold text-primary">
          {(brandName ?? 'B').charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <span className="text-sm font-bold text-foreground block truncate">
            {brandName ? `${brandName}` : 'Brand Portal'}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {brandName ? 'Brand Portal' : 'Manage your brand'}
          </span>
        </div>
      </div>

      <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto">
        {navLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 px-4 py-2 text-sm transition-colors duration-150',
              pathname === href || pathname.startsWith(href + '/')
                ? 'text-primary font-medium border-l-2 border-primary bg-primary-tint'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted border-l-2 border-transparent'
            )}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>

      {/* Prominent — brands care how they look publicly, so this reads as a
          button, not a buried footer link. */}
      {brandSlug && (
        <div className="border-t border-border px-3 py-3">
          <a
            href={`/brands/${brandSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-primary/30 px-3 py-2.5 text-sm font-medium text-primary hover:bg-primary-tint transition-colors duration-150"
          >
            <ExternalLink size={15} />
            View Public Profile
          </a>
        </div>
      )}

      {/* User menu - pinned to bottom of sidebar.
          For brand-portal users (creators with an approved brand claim),
          UserMenu offers "Switch to Creator dashboard" as a role-switch target. */}
      <UserMenu theme="light" context="brand-portal" />
    </aside>
  )
}
