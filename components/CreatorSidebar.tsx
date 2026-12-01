'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Home, PenSquare, Search, Settings } from 'lucide-react'
import { Logo } from '@/components/Logo'

interface CreatorSidebarProps {
  reviewCount: number
}

const navItems = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/my-reviews', label: 'My Reviews', icon: PenSquare, showCount: true },
  { href: '/brands', label: 'Browse Brands', icon: Search },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function CreatorSidebar({ reviewCount }: CreatorSidebarProps) {
  const pathname = usePathname()

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="creator-sidebar hidden md:flex">
        <div className="px-5 pt-5 pb-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo size={28} />
            <span className="text-base font-bold text-[#123421] tracking-tight">Vouchtribe</span>
          </Link>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {navItems.map(({ href, label, icon: Icon, showCount }) => {
            const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'creator-sidebar-item',
                  isActive && 'creator-sidebar-item-active'
                )}
              >
                <Icon size={18} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span>{label}</span>
                    {showCount && reviewCount === 0 && (
                      <span className="h-2 w-2 rounded-full bg-rose-400 shrink-0" />
                    )}
                  </div>
                  {showCount && (
                    <span className="text-[11px] leading-none text-stone-400 mt-0.5 block">
                      {reviewCount} submitted
                    </span>
                  )}
                </div>
              </Link>
            )
          })}
        </nav>

        {/* Motivational message at sidebar bottom */}
        <div className="px-4 pb-5">
          <div className="journal-paper rounded-2xl p-4 text-center">
            <p className="text-xs leading-relaxed text-stone-500" style={{ fontFamily: 'Georgia, serif' }}>
              Your voice builds safer spaces for all creators.
            </p>
            <span className="mt-2 inline-block text-primary text-lg">&#x2765;</span>
          </div>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="creator-mobile-nav md:hidden">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'creator-mobile-nav-item',
                isActive && 'creator-mobile-nav-item-active'
              )}
            >
              <Icon size={20} />
              <span className="text-[10px] leading-none mt-1">{label}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
