'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Shield, LayoutDashboard, PenSquare, User, Building2, Users, TrendingUp, Bell, Settings, LogOut } from 'lucide-react'
import { Logo } from '@/components/Logo'
import type { UserRole } from '@/types/database'

interface MemberNavProps {
  role: UserRole
  onLogout: () => void
}

const memberLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/reviews/new', label: 'Write Review', icon: PenSquare },
  { href: '/profile', label: 'Profile', icon: User },
]

const fullMemberLinks = [
  { href: '/brands', label: 'Brand Directory', icon: Building2 },
  { href: '/influencers', label: 'Influencers', icon: Users },
  { href: '/benchmarks', label: 'Benchmarks', icon: TrendingUp },
  { href: '/notifications', label: 'Notifications', icon: Bell },
]

const adminLinks = [
  { href: '/admin/applications', label: 'Applications', icon: Users },
  { href: '/admin/members', label: 'Members', icon: Users },
  { href: '/admin/brands', label: 'Brands', icon: Building2 },
  { href: '/admin/disputes', label: 'Disputes', icon: Shield },
  { href: '/admin/analytics', label: 'Analytics', icon: TrendingUp },
]

export function MemberNav({ role, onLogout }: MemberNavProps) {
  const pathname = usePathname()

  const links = [
    ...memberLinks,
    ...(role === 'full_member' || role === 'admin' ? fullMemberLinks : []),
    ...(role === 'admin' ? adminLinks : []),
  ]

  return (
    <aside className="w-64 border-r border-border bg-white h-screen sticky top-0 flex flex-col">
      <div className="p-4 border-b border-border">
        <Link href="/" className="flex items-center gap-2">
          <Logo size={26} />
          <span className="text-lg font-bold text-foreground">VouchTribe</span>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
              pathname === href
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>

      <div className="p-3 border-t border-border">
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <LogOut size={18} />
          Log out
        </button>
      </div>
    </aside>
  )
}
