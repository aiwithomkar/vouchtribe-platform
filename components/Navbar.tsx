'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { RoleSwitcher } from '@/components/RoleSwitcher'
import { Logo } from '@/components/Logo'
import { analytics } from '@/lib/analytics'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/brands', label: 'Brands' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/about', label: 'About' },
  { href: '/for-brands', label: 'For Brands' },
]

export function Navbar() {
  const pathname = usePathname()
  const { user, role } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  function isActive(href: string) {
    if (href === '/') return pathname === '/'
    if (href === '/brands') return pathname === '/brands' || pathname.startsWith('/brands/')
    return pathname === href
  }

  // Apply Atlas (cream/atmospheric) treatment on public marketing surfaces.
  // Authenticated routes keep the original white-translucent look unchanged.
  // Public routes covered: /, /about, /for-brands, /founding-members, /brands,
  //   /brands/*, /guidelines, /terms, /privacy, /grievance.
  // Conversion routes (/apply, /claim-brand, /login) keep the clean white style.
  const ATLAS_PATHS = ['/', '/about', '/for-brands', '/founding-members', '/guidelines', '/terms', '/privacy', '/grievance']
  const isAtlas = ATLAS_PATHS.includes(pathname) || pathname.startsWith('/brands')
  const isBufferHome = pathname === '/'

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300 ease-out',
        isBufferHome
          ? scrolled
            ? 'bg-[rgba(246,245,238,0.88)] backdrop-blur-2xl border-b border-[rgba(33,49,48,0.12)] py-3'
            : 'bg-[#f6f5ee] border-transparent py-4'
          : scrolled
          ? 'bg-[rgba(240,234,216,0.6)] backdrop-blur-2xl backdrop-saturate-150 border-b border-[rgba(31,79,53,0.15)] shadow-[0_4px_24px_rgba(31,79,53,0.06)] py-3'
          : isAtlas
            ? 'bg-transparent border-transparent backdrop-blur-none shadow-none py-5'
            : 'bg-white/80 backdrop-blur-xl border-b border-black/[0.06] py-4'
      )}
      // Pre-allocate a compositor layer so the scroll transition (which
      // animates backdrop-filter + padding + shadow) doesn't repaint the
      // surrounding section on every frame. Scoped to <header> only -
      // applying this globally would inflate memory.
      style={{ willChange: 'backdrop-filter, padding' }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Logo size={28} />
          <span className={cn('text-base md:text-lg font-bold', isBufferHome ? 'text-[#213130]' : 'text-[#1F4F35]')}>VouchTribe</span>
        </Link>

        {/* Desktop nav - Atlas-style outlined frosted pills */}
        <nav className="hidden sm:flex items-center gap-2">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                isBufferHome ? 'buffer-nav-link' : 'atlas-btn !py-1.5 !px-4 text-sm',
                isBufferHome && isActive(href) && 'buffer-nav-link-active',
                !isBufferHome && isActive(href) && 'bg-[rgba(248,244,235,0.7)] !border-[rgba(31,79,53,0.45)] font-semibold'
              )}
            >
              {label}
            </Link>
          ))}
          {role === 'admin' && (
            <Link
              href="/admin/applications"
              className={cn(
                isBufferHome ? 'buffer-nav-link' : 'atlas-btn !py-1.5 !px-4 text-sm',
                isBufferHome && pathname.startsWith('/admin') && 'buffer-nav-link-active',
                !isBufferHome && pathname.startsWith('/admin') && 'bg-[rgba(248,244,235,0.7)] !border-[rgba(31,79,53,0.45)] font-semibold'
              )}
            >
              Admin
            </Link>
          )}
        </nav>

        {/* Desktop CTA - frosted "Log in" + solid green gradient "Join" */}
        <div className="hidden sm:flex items-center gap-2">
          {user ? (
            <>
              <RoleSwitcher />
              <Link
                href={role === 'admin' ? '/admin/applications' : '/dashboard'}
                className={isBufferHome ? 'buffer-nav-link' : 'atlas-btn !py-1.5 !px-4 text-sm'}
              >
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className={isBufferHome ? 'buffer-nav-link' : 'atlas-btn !py-1.5 !px-4 text-sm'}>
                Log in
              </Link>
              <Link
                href="/apply"
                onClick={() => analytics.ctaClicked('join_creator', 'navbar')}
                className={isBufferHome ? 'buffer-nav-cta' : 'atlas-btn-primary !py-1.5 !px-5 text-sm'}
              >
                Join as a creator &rarr;
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="sm:hidden flex items-center justify-center w-11 h-11 rounded-full text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile slide-down menu */}
      {mobileOpen && (
        <div
          className="sm:hidden border-t border-gray-100 px-4 pb-6 pt-2"
          style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}
        >
          <nav className="flex flex-col gap-1">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'px-4 py-3 text-sm rounded-xl transition-colors min-h-[48px] flex items-center',
                  isActive(href)
                    ? 'bg-gray-50 text-gray-900 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                {label}
              </Link>
            ))}
            {role === 'admin' && (
              <Link
                href="/admin/applications"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'px-4 py-3 text-sm rounded-xl transition-colors min-h-[48px] flex items-center',
                  pathname.startsWith('/admin')
                    ? 'bg-gray-50 text-gray-900 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                Admin
              </Link>
            )}
          </nav>

          <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-2">
            {user ? (
              <>
                <div className="flex justify-center mb-1">
                  <RoleSwitcher />
                </div>
                <Link href={role === 'admin' ? '/admin/applications' : '/dashboard'} onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" className="w-full">Dashboard</Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/apply" onClick={() => { analytics.ctaClicked('join_creator', 'navbar_mobile'); setMobileOpen(false) }}>
                  <Button className="w-full">Join as a creator &rarr;</Button>
                </Link>
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="ghost" className="w-full">Log in</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
