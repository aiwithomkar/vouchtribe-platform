import type { Metadata } from 'next'
import { createAdminClient } from '@/lib/supabase/admin'
import { loadFoundingContent } from '@/lib/content-loader'
import { loadPlatformSettings } from '@/lib/platform-settings'

export const metadata: Metadata = {
  title: { absolute: 'Founding Members - VouchTribe' },
  description: 'Join the first 500 verified Indian creators on VouchTribe. Founding members get lifetime Pro access, profile badge, and early feature access.',
  openGraph: {
    title: { absolute: 'Become a VouchTribe Founding Member' },
    description: 'First 500 creators get lifetime Pro access. Shape the future of creator-brand transparency in India.',
    url: 'https://vouchtribe.example.invalid/founding-members',
    siteName: 'VouchTribe',
  },
  alternates: { canonical: 'https://vouchtribe.example.invalid/founding-members' },
}
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import { Star, Crown, Sparkles, Gift, ArrowRight } from 'lucide-react'

const PERK_ICONS = [Crown, Sparkles, Gift, Star]

export default async function FoundingMembersPage() {
  const content = await loadFoundingContent()
  const platformSettings = await loadPlatformSettings()
  const threshold = platformSettings.founding_member_threshold

  // Aggregate-only count over the RLS-locked `profiles` table. We use the
  // admin (service-role) client here - same pattern as the homepage trust
  // bar - because this page renders for anonymous visitors. The anon
  // client returns 0 here post-migration 0009 (anon_lockdown), and
  // granting anon SELECT on profiles would leak every member's identity.
  // Service role + a count-only `head: true` query is the correct shape.
  const adminClient = createAdminClient()
  const { count, error: countErr } = await adminClient
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('is_founding_member', true)

  if (count === null) {
    console.warn('[founding-members] count null - RLS-as-zero suspected:', countErr?.message)
  }

  const memberCount = count ?? 0
  const spotsLeft = Math.max(0, threshold - memberCount)

  return (
    <div className="bg-atlas atlas-grain min-h-screen">
      <div className="atlas-glow">
        <div className="mx-auto max-w-3xl px-4 py-20 md:py-28">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 rounded-full glass-pill px-4 py-1.5 text-sm font-medium text-[#163827] mb-6">
              <Crown size={16} />
              Limited to first {threshold} creators
            </div>
            <h1 className="font-serif-display text-5xl md:text-7xl text-stone-900 mb-6">
              {content.title}
            </h1>
            <p className="font-serif-display text-2xl md:text-3xl italic text-stone-700">
              <span className="text-[#1F4F35] not-italic font-medium">{spotsLeft}</span> of {threshold} spots remaining
            </p>
          </div>

          <div className="glass-atlas p-6 mb-12">
            <div className="h-3 w-full rounded-full bg-stone-200/60 overflow-hidden">
              <div className="h-full rounded-full bg-[#1F4F35] transition-all" style={{ width: `${(memberCount / threshold) * 100}%` }} />
            </div>
            <div className="flex justify-between text-xs text-stone-500 mt-2">
              <span>{memberCount} joined</span>
              <span>{threshold} total</span>
            </div>
          </div>

          <div className="glass-atlas p-8 mb-8">
            <p className="text-stone-700 leading-relaxed text-lg">{content.description}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
            {content.perks.map((p, i) => {
              const Icon = PERK_ICONS[i % PERK_ICONS.length]
              return (
                <div key={i} className="glass-atlas p-5 flex items-start gap-4">
                  <div className="shrink-0 h-10 w-10 rounded-full bg-emerald-100/60 flex items-center justify-center">
                    <Icon size={20} className="text-[#1F4F35]" />
                  </div>
                  <div>
                    {/* h2 (not h3) so the page's heading outline is
                        h1 → h2 sequentially. The visual styling is
                        Tailwind-driven so changing the tag doesn't
                        affect appearance. */}
                    <h2 className="font-semibold text-stone-900">{p.title}</h2>
                    <p className="text-sm text-stone-700 mt-0.5">{p.description}</p>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="atlas-glow rounded-3xl p-10 md:p-14 text-center" style={{ background: 'linear-gradient(135deg, rgba(225,29,72,0.08) 0%, rgba(225,29,72,0.04) 100%)' }}>
            <p className="font-serif-display italic text-2xl md:text-3xl text-[#1F4F35] mb-6">Only {spotsLeft} spots left.</p>
            <Link href="/apply">
              <Button size="lg">
                Apply Now <ArrowRight size={18} className="ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
