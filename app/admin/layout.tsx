'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Shield, Users, FileText, Building2, AlertTriangle, BarChart3, Settings, MessageSquare, ExternalLink, ScrollText, Flag, ClipboardCheck, Clock, Mail } from 'lucide-react'
import { UserMenu } from '@/components/UserMenu'

const adminNav = [
  { href: '/admin/applications', label: 'Applications', icon: Users },
  { href: '/admin/reviews', label: 'All Reviews', icon: ScrollText },
  { href: '/admin/review-queue', label: 'Review Queue', icon: Clock },
  { href: '/admin/members', label: 'Members', icon: Users },
  { href: '/admin/brands', label: 'Brands', icon: Building2 },
  { href: '/admin/brand-claims', label: 'Brand Claims', icon: ClipboardCheck },
  { href: '/admin/disputes', label: 'Disputes', icon: AlertTriangle },
  { href: '/admin/moderation', label: 'Review Moderation', icon: MessageSquare },
  { href: '/admin/reports', label: 'Review Reports', icon: Flag },
  { href: '/admin/emails', label: 'Email Templates', icon: Mail },
  { href: '/admin/content', label: 'Content CMS', icon: FileText },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/audit-log', label: 'Audit Log', icon: ScrollText },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen flex bg-white">
      {/* Sidebar - dark */}
      <aside className="w-60 bg-[#0A0A0A] border-r border-white/[0.06] flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-4 border-b border-stone-700">
          <Link href="/admin/applications" className="flex items-center gap-2">
            <div>
              <span className="text-sm font-bold text-white block">VouchTribe</span>
              <span className="text-[10px] uppercase tracking-wider text-stone-500">Admin</span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto">
          {adminNav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-4 py-2 text-sm transition-colors duration-150',
                pathname === href || pathname.startsWith(href + '/')
                  ? 'text-white border-l-2 border-primary bg-white/5'
                  : 'text-stone-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent'
              )}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-stone-700">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 text-sm text-stone-400 hover:text-white hover:bg-white/5 transition-colors duration-150"
          >
            <ExternalLink size={16} />
            View Site
          </Link>
        </div>

        {/* User menu - pinned to bottom of sidebar.
            Identity, optional role switching (only shows if there's a brand
            claim to switch to), and logout. */}
        <UserMenu theme="dark" context="admin" />
      </aside>

      {/* Main */}
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  )
}
