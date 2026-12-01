import Link from 'next/link'
import type { Metadata } from 'next'
import { loadHowItWorksContent } from '@/lib/content-loader'

const BASE_URL = 'https://vouchtribe.example.invalid'

export const metadata: Metadata = {
  title: 'How VouchTribe Works — Brand Reputation for Indian Creators',
  description: "VouchTribe is India's verified creator-protection platform. Understand how verified Indian creators anonymously review brand collabs — and how to use it before your next deal.",
  keywords: ['how VouchTribe works', 'brand reputation platform India', 'creator brand reviews India', 'anonymous brand collab reviews'],
  alternates: { canonical: `${BASE_URL}/how-it-works` },
  openGraph: {
    title: 'How VouchTribe Works — Brand Reputation for Indian Creators',
    description: "India's verified creator-protection platform. Anonymous brand-collab reviews covering pay, creative freedom, communication, and red flags.",
    url: `${BASE_URL}/how-it-works`,
    siteName: 'VouchTribe',
    type: 'website',
  },
}

// Server component — loadHowItWorksContent() uses createClient() (server-side Supabase)
// which is valid in async server components. Falls back to hardcoded defaults if no
// 'how_it_works' row exists in site_content, matching the pattern of all other CMS pages.
export default async function HowItWorksPage() {
  const content = await loadHowItWorksContent()

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: content.page_title,
    description: "India's verified creator-protection platform for anonymous brand-collab reviews. Covers pay timelines, creative freedom, communication, and red flags.",
    url: `${BASE_URL}/how-it-works`,
    inLanguage: 'en-IN',
    publisher: {
      '@type': 'Organization',
      name: 'VouchTribe',
      url: BASE_URL,
    },
  }

  // FAQPage schema generated from the same content the page renders — always in sync.
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.qa.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <div className="bg-atlas atlas-grain min-h-screen">
        <div className="mx-auto max-w-3xl px-4 py-16 md:py-20">

          <h1 className="font-serif-display text-4xl md:text-5xl text-stone-900 mb-4">
            {content.page_title}
          </h1>
          <p className="text-stone-500 text-lg leading-relaxed mb-12">
            {content.page_subtitle}
          </p>

          <div className="space-y-10">
            {content.qa.map(({ q, a }) => (
              <div key={q} className="border-b border-border pb-10 last:border-0">
                <h2 className="text-lg font-bold text-stone-900 mb-2">{q}</h2>
                <p className="text-stone-600 leading-relaxed">{a}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 rounded-2xl bg-[#1F4F35] text-white p-8 text-center">
            <h2 className="text-xl font-bold mb-2">{content.cta_title}</h2>
            <p className="text-white/80 text-sm mb-5">{content.cta_subtitle}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/apply" className="inline-block bg-white text-[#1F4F35] font-semibold text-sm px-6 py-2.5 rounded-full hover:bg-stone-100 transition-colors">
                Apply to join →
              </Link>
              <Link href="/brands" className="inline-block border border-white/40 text-white font-semibold text-sm px-6 py-2.5 rounded-full hover:bg-white/10 transition-colors">
                Browse brand directory
              </Link>
            </div>
          </div>

        </div>
      </div>
    </>
  )
}
