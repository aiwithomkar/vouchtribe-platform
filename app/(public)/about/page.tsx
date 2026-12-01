import type { Metadata } from 'next'
import { loadAboutContent } from '@/lib/content-loader'
import { Heart, Users } from 'lucide-react'

export const metadata: Metadata = {
  title: { absolute: 'About VouchTribe - The Creator Brand Check' },
  description: 'VouchTribe is the tribe that vouches for each other. Built by Indian creators tired of going into brand deals blind. Learn our story and mission.',
  openGraph: {
    title: { absolute: 'About VouchTribe - Built by Indian Creators' },
    description: "The story behind India's first creator-to-creator brand review platform.",
    url: 'https://vouchtribe.example.invalid/about',
    siteName: 'VouchTribe',
  },
  alternates: { canonical: 'https://vouchtribe.example.invalid/about' },
}

export default async function AboutPage() {
  const content = await loadAboutContent()

  return (
    <div className="bg-atlas atlas-grain min-h-screen">
      <div className="atlas-glow">
        <div className="mx-auto max-w-3xl px-4 py-20 md:py-28">
          <h1 className="font-serif-display text-5xl md:text-7xl text-stone-900 mb-10">
            Why this exists
          </h1>

          <div className="glass-atlas p-8 md:p-10 mb-8 space-y-4 text-stone-700 leading-relaxed">
            {content.origin_story.split('\n\n').map((p, i) => (
              <p key={i} className={i === content.origin_story.split('\n\n').length - 1 ? 'font-serif-display italic text-lg md:text-xl text-[#1F4F35] leading-snug border-l-4 border-emerald-300 pl-4 mt-4' : ''}>
                {p}
              </p>
            ))}
          </div>

          <div className="glass-atlas p-8 md:p-10 mb-8 text-center" style={{ background: 'rgba(255, 241, 242, 0.5)' }}>
            <Heart size={32} className="mx-auto text-[#1F4F35] mb-3" />
            <h2 className="font-serif-display text-2xl md:text-3xl text-stone-900 mb-2">Our mission</h2>
            <p className="text-lg text-stone-800">{content.mission}</p>
          </div>

          <div className="glass-atlas p-8 md:p-10">
            <div className="flex items-center gap-2 mb-4">
              <Users size={20} className="text-[#1F4F35]" />
              <h2 className="font-serif-display text-2xl md:text-3xl text-stone-900">The team</h2>
            </div>
            <p className="text-stone-700 leading-relaxed">{content.team_description}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
