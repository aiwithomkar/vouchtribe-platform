import type { Metadata } from 'next'
import { loadForBrandsContent } from '@/lib/content-loader'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'

export const metadata: Metadata = {
  title: { absolute: 'For Brands - Claim Your VouchTribe Profile' },
  description: 'Brands, see what Indian creators are saying about collaborating with you. Respond to reviews, track reputation, and earn the trusted badge on VouchTribe.',
  openGraph: {
    title: { absolute: 'For Brands - VouchTribe' },
    description: 'Respond to creator reviews, build trust with verified badges, and understand how the creator community sees your brand.',
    url: 'https://vouchtribe.example.invalid/for-brands',
    siteName: 'VouchTribe',
  },
  alternates: { canonical: 'https://vouchtribe.example.invalid/for-brands' },
}
import { Building2, BarChart3, MessageSquare, Award, ChevronDown, Eye, TrendingUp, Search, Users, Shield, ArrowUpCircle, CheckCircle } from 'lucide-react'

const ICONS = [Eye, TrendingUp, Users, BarChart3, MessageSquare, Award]

export default async function ForBrandsPage() {
  const content = await loadForBrandsContent()

  return (
    <div className="bg-atlas atlas-grain min-h-screen">
      <div className="atlas-glow">
        <div className="mx-auto max-w-4xl px-4 py-20 md:py-28">
          <h1 className="font-serif-display text-5xl md:text-7xl text-stone-900 mb-6">{content.headline}</h1>

          <div className="glass-atlas p-8 md:p-10 mb-12">
            {content.intro.split('\n\n').map((p, i) => (
              <p key={i} className={`${i === 0 ? 'text-lg text-stone-900 font-medium mb-4' : 'text-stone-700 leading-relaxed'}`}>{p}</p>
            ))}
          </div>

          <h2 className="font-serif-display text-3xl md:text-4xl text-stone-900 mb-8">Why you should care</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-16">
            {content.benefits.map((b, i) => {
              const Icon = ICONS[i % ICONS.length]
              return (
                <div key={i} className="glass-atlas p-6">
                  <Icon size={20} className="text-[#1F4F35] mb-2" />
                  <h3 className="font-semibold text-stone-900 mb-1">{b.title}</h3>
                  <p className="text-sm text-stone-700">{b.description}</p>
                </div>
              )
            })}
          </div>

          {/* Improvement section - pink-tinted glass highlight */}
          <div className="glass-atlas p-8 md:p-10 mb-16" style={{ background: 'rgba(255, 241, 242, 0.5)' }}>
            <div className="flex items-center gap-3 mb-4">
              <ArrowUpCircle size={24} className="text-[#1F4F35] shrink-0" />
              <h2 className="font-serif-display text-2xl md:text-3xl text-stone-900">{content.improvement_section.title}</h2>
            </div>
            <p className="text-sm text-stone-700 leading-relaxed mb-3">{content.improvement_section.intro}</p>
            <p className="text-sm text-stone-700 leading-relaxed mb-4">{content.improvement_section.explanation}</p>
            <p className="text-sm font-medium text-stone-900 mb-3">Here&apos;s what that looks like:</p>
            <div className="space-y-2 mb-4">
              {content.improvement_section.bullets.map((bullet, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle size={14} className="text-[#1F4F35] mt-0.5 shrink-0" />
                  <p className="text-sm text-stone-700">{bullet}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-stone-700 leading-relaxed mb-3">{content.improvement_section.outro}</p>
            <p className="font-serif-display italic text-lg md:text-xl text-[#1F4F35] leading-snug border-l-4 border-emerald-300 pl-4">{content.improvement_section.closing}</p>
          </div>

          <h2 className="font-serif-display text-3xl md:text-4xl text-stone-900 mb-8">Who this is for</h2>
          <div className="space-y-3 mb-16">
            {content.use_cases.map((uc, i) => (
              <div key={i} className="glass-atlas p-5 flex gap-3">
                <div className="mt-1 h-2 w-2 rounded-full bg-[#1F4F35] shrink-0" />
                <div>
                  <p className="text-sm font-medium text-stone-900">{uc.who}</p>
                  <p className="text-sm text-stone-700">{uc.what}</p>
                </div>
              </div>
            ))}
          </div>

          <h2 className="font-serif-display text-3xl md:text-4xl text-stone-900 mb-8">FAQ for brands</h2>
          <div className="space-y-4 mb-16">
            {content.faq.map((f, i) => (
              <details key={i} className="group glass-atlas p-5">
                <summary className="flex items-center justify-between cursor-pointer text-stone-900 font-medium">
                  {f.question}
                  <ChevronDown size={18} className="text-stone-500 group-open:rotate-180 transition-transform" />
                </summary>
                <p className="mt-3 text-sm text-stone-700">{f.answer}</p>
              </details>
            ))}
          </div>

          <div className="glass-atlas p-8 md:p-10 text-center">
            <h3 className="font-serif-display text-2xl md:text-3xl text-stone-900 mb-2">{content.cta_text}</h3>
            <p className="text-sm text-stone-700 mb-4">Claim your brand profile or reach out for dashboard pricing.</p>
            <Link href="/claim-brand"><Button size="lg">Claim Your Brand</Button></Link>
          </div>
        </div>
      </div>
    </div>
  )
}
