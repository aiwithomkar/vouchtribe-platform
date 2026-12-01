import Link from 'next/link'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Metadata } from 'next'

const BASE_URL = 'https://vouchtribe.example.invalid'

export const metadata: Metadata = {
  title: 'Brands Flagged by Creators — Collab Red Flags | VouchTribe',
  description: 'Brands that the Indian creator community has flagged for concerning collab practices. Join VouchTribe to see the full details and protect yourself before your next partnership.',
  keywords: ['brands flagged by creators India', 'influencer brand red flags India', 'bad brands creator collabs India', 'VouchTribe red flags'],
  alternates: { canonical: `${BASE_URL}/brands/red-flags` },
  openGraph: {
    title: 'Brands Flagged by Creators — Collab Red Flags | VouchTribe',
    description: 'Brands that the Indian creator community has flagged for concerning collab practices.',
    url: `${BASE_URL}/brands/red-flags`,
    siteName: 'VouchTribe',
    type: 'website',
  },
}

const FAQS = [
  {
    q: 'How can I check if a brand pays creators on time in India?',
    a: 'VouchTribe is a platform where verified Indian creators submit anonymous reviews of brand collaborations, including a specific score for pay timelines. Before accepting a collab, you can check a brand\'s pay timeline rating on VouchTribe to see what other creators experienced. Apply to join to access the full ratings.',
  },
  {
    q: 'How do I research a brand\'s reputation before a collab?',
    a: 'The most reliable way is to hear from other creators who have worked with the brand directly. VouchTribe collects anonymous, verified reviews from Indian creators covering pay timelines, creative freedom, brief clarity, communication quality, and any contract red flags. Browse the brand directory and check a brand\'s profile before you pitch or accept.',
  },
  {
    q: 'What should I verify before accepting a brand deal?',
    a: 'At minimum: payment terms and timeline, exclusivity clauses, content usage rights, revision and approval process, and the brand\'s track record with other creators. VouchTribe surfaces the last point — community-verified experience data on how a brand actually operates, not just how they present themselves in a brief.',
  },
  {
    q: 'Is there a way to see other creators\' experiences with a brand?',
    a: 'Yes — that is exactly what VouchTribe is for. Verified Indian creators submit anonymous reviews after real collaborations, covering everything from payment reliability to how much creative freedom the brand actually allows. Apply to join to read full review histories for any brand in the directory.',
  },
  {
    q: 'What does a community red flag mean?',
    a: 'A red flag is triggered when multiple verified creators report serious concerns about a brand\'s collaboration practices — things like non-payment, contract violations, aggressive IP claims, or sustained unprofessional behaviour. A red flag is not a rumour or a single complaint; it reflects a pattern documented across independent creator reviews. The specific reasons are visible to VouchTribe members.',
  },
  {
    q: 'Can a brand lose its red flag?',
    a: 'Yes. A red flag can be removed if the brand demonstrates a genuine change in practices and new creator reviews reflect that improvement. Brands can also submit a response through VouchTribe\'s brand portal, which is visible alongside the community\'s concerns. The flag status is reviewed periodically by the VouchTribe moderation team.',
  },
  {
    q: 'How do I report a bad collab experience?',
    a: 'Apply to join VouchTribe as a verified creator. Once approved, you can submit a detailed review for any brand you\'ve collaborated with. If your experience includes serious concerns, it will be factored into the community\'s overall assessment of that brand.',
  },
]

export default async function RedFlagsPage() {
  const supabase = createAdminClient()
  const { data: brands } = await supabase
    .from('brands')
    .select('name, slug, category')
    .eq('is_red_flagged', true)
    .order('name')

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Brands flagged by the Indian creator community',
    numberOfItems: brands?.length ?? 0,
    itemListElement: (brands ?? []).map((brand, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: brand.name,
      url: `${BASE_URL}/brands/${brand.slug}`,
    })),
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="bg-atlas atlas-grain min-h-screen">
        <div className="mx-auto max-w-4xl px-4 py-16 md:py-20">

          {/* Breadcrumb */}
          <nav className="text-sm text-stone-500 mb-6 flex items-center gap-1.5">
            <Link href="/brands" className="hover:text-stone-700">Brand Directory</Link>
            <span>›</span>
            <span className="text-stone-700">Red Flags</span>
          </nav>

          {/* Header */}
          <h1 className="font-serif-display text-4xl md:text-5xl text-stone-900 mb-4">
            Brands flagged by the creator community
          </h1>

          {/* Editorial intro */}
          <p className="text-stone-600 text-lg leading-relaxed mb-6 max-w-3xl">
            A community red flag on VouchTribe is not a casual complaint. It reflects a documented pattern of behaviour — reported independently by multiple verified Indian creators — that poses meaningful risk to any creator considering a collaboration. Common triggers include non-payment or severely delayed payment, retroactive changes to agreed deliverables, aggressive intellectual property or exclusivity claims, and sustained unprofessional conduct from brand-side contacts.
          </p>
          <p className="text-stone-600 text-lg leading-relaxed mb-10 max-w-3xl">
            The brands listed below have been flagged by the VouchTribe community. The specific reasons, review details, and any brand responses are visible to verified members. If you are considering working with any brand on this list, we strongly recommend reviewing the full community record first. Apply to join to access that information before you sign or accept anything.
          </p>

          {/* Brand list */}
          {brands && brands.length > 0 ? (
            <>
              <p className="text-sm text-stone-500 mb-4">
                {brands.length} {brands.length === 1 ? 'brand' : 'brands'} currently flagged
              </p>
              <div className="space-y-3 mb-14">
                {brands.map((brand) => (
                  <div key={brand.slug} className="flex items-center gap-4 rounded-xl border border-red-200 bg-red-50 px-5 py-4">
                    <span className="text-red-400 text-lg shrink-0">⚑</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-stone-900 truncate">{brand.name}</p>
                      {brand.category && (
                        <span className="text-xs text-stone-400">{brand.category}</span>
                      )}
                    </div>
                    <Link
                      href="/apply"
                      className="text-xs font-medium text-[#1F4F35] hover:underline shrink-0"
                    >
                      Apply to see why →
                    </Link>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-border bg-white p-10 text-center mb-14">
              <p className="text-2xl mb-3">✓</p>
              <p className="font-semibold text-stone-800 mb-1">No brands currently flagged</p>
              <p className="text-stone-500 text-sm max-w-sm mx-auto">
                The VouchTribe community has not flagged any brands at this time. This page will update as creator reviews accumulate and patterns emerge.
              </p>
            </div>
          )}

          {/* CTA */}
          <div className="rounded-2xl bg-[#1F4F35] text-white p-8 text-center mb-14">
            <h2 className="text-xl font-bold mb-2">See the full details behind each flag</h2>
            <p className="text-white/80 text-sm mb-5">Join VouchTribe as a verified Indian creator to read the specific creator reports, brand responses, and full review history for any flagged brand.</p>
            <Link
              href="/apply"
              className="inline-block bg-white text-[#1F4F35] font-semibold text-sm px-6 py-2.5 rounded-full hover:bg-stone-100 transition-colors"
            >
              Apply to join →
            </Link>
          </div>

          {/* FAQ */}
          <section className="mb-14">
            <h2 className="text-xl font-bold text-stone-900 mb-5">Frequently asked questions</h2>
            <div className="space-y-5">
              {FAQS.map(({ q, a }) => (
                <div key={q}>
                  <h3 className="font-semibold text-stone-800 mb-1">{q}</h3>
                  <p className="text-stone-600 text-sm leading-relaxed">{a}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-stone-400">
              <Link href="/how-it-works" className="text-[#1F4F35] hover:underline">How VouchTribe works →</Link>
            </p>
          </section>

          {/* Internal links */}
          <section>
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-3">Explore more</h2>
            <div className="flex flex-wrap gap-2">
              <Link href="/brands/top-rated" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">
                Top-rated brands
              </Link>
              <Link href="/brands/category/beauty" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">Beauty</Link>
              <Link href="/brands/category/fashion" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">Fashion</Link>
              <Link href="/brands/category/fintech" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">Fintech</Link>
              <Link href="/brands/category/edtech" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">Edtech</Link>
              <Link href="/brands" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">All brands</Link>
            </div>
          </section>

        </div>
      </div>
    </>
  )
}
