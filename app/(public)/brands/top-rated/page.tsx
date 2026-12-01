import Link from 'next/link'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Metadata } from 'next'

// Shared AEO FAQ answers — question-shaped content for AI Overviews and answer engines.

const BASE_URL = 'https://vouchtribe.example.invalid'

export const metadata: Metadata = {
  title: 'Top-Rated Brands by Indian Creators | VouchTribe',
  description: 'Discover which brands Indian creators rate highest for fair pay, creative freedom, and professional communication. Join VouchTribe to see full ratings.',
  keywords: ['top rated brands India influencer', 'best brands for creator collabs India', 'VouchTribe top brands'],
  alternates: { canonical: `${BASE_URL}/brands/top-rated` },
  openGraph: {
    title: 'Top-Rated Brands by Indian Creators | VouchTribe',
    description: 'Discover which brands Indian creators rate highest for fair pay, creative freedom, and professional communication.',
    url: `${BASE_URL}/brands/top-rated`,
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
    q: 'How is a brand\'s rating calculated?',
    a: 'Ratings are calculated from verified creator reviews submitted after real brand collaborations. Each review scores the brand on pay timelines, creative freedom, brief clarity, communication, and overall experience. The aggregate score reflects the community\'s collective experience — not advertising spend or brand submissions.',
  },
  {
    q: 'Why can\'t I see the actual scores?',
    a: 'Full ratings are visible to verified VouchTribe members — Indian creators who have applied and been approved. This keeps the data trustworthy and the community protected. Apply to join and you\'ll have access to every brand\'s full score breakdown.',
  },
  {
    q: 'How do I add a review for a brand I\'ve worked with?',
    a: 'Once you\'re a verified VouchTribe member, you can submit anonymous reviews for any brand you\'ve collaborated with. Your review contributes to the community\'s collective knowledge and helps other creators make informed decisions.',
  },
]

export default async function TopRatedPage() {
  const supabase = createAdminClient()
  const { data: brands } = await supabase
    .from('brands')
    .select('name, slug, category')
    .gte('total_reviews', 1)
    .order('avg_overall', { ascending: false })
    .order('name')

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Top-rated brands by Indian creators',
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
            <span className="text-stone-700">Top Rated</span>
          </nav>

          {/* Header */}
          <h1 className="font-serif-display text-4xl md:text-5xl text-stone-900 mb-4">
            Brands Indian creators rate highest
          </h1>

          {/* Editorial intro */}
          <p className="text-stone-600 text-lg leading-relaxed mb-6 max-w-3xl">
            Not all brand collaborations are created equal. Some brands come with clear briefs, on-time payments, genuine creative respect, and responsive communication. Others are chaotic, slow-paying, and exhausting. The brands listed here have earned consistently high scores from verified Indian creators across all four dimensions VouchTribe tracks: pay timelines, creative freedom, brief clarity, and communication.
          </p>
          <p className="text-stone-600 text-lg leading-relaxed mb-10 max-w-3xl">
            This list is ordered by community rating — not by brand size, marketing budget, or how recently the brand was added. Every position is earned. The scores behind the rankings are visible to VouchTribe members; apply to join to see the full breakdown before your next collab negotiation.
          </p>

          {/* Brand list */}
          {brands && brands.length > 0 ? (
            <>
              <p className="text-sm text-stone-500 mb-4">{brands.length} {brands.length === 1 ? 'brand' : 'brands'} ranked by creator rating</p>
              <div className="space-y-3 mb-14">
                {brands.map((brand, i) => (
                  <div key={brand.slug} className="flex items-center gap-4 rounded-xl border border-border bg-white px-5 py-4">
                    <span className="text-2xl font-bold text-stone-200 w-8 shrink-0 text-right">{i + 1}</span>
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
                      Apply to see ratings →
                    </Link>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-border bg-white p-8 text-center mb-14">
              <p className="text-stone-500 text-sm">No rated brands yet — check back as the community grows.</p>
            </div>
          )}

          {/* CTA */}
          <div className="rounded-2xl bg-[#1F4F35] text-white p-8 text-center mb-14">
            <h2 className="text-xl font-bold mb-2">See the full scores behind these rankings</h2>
            <p className="text-white/80 text-sm mb-5">Join VouchTribe as a verified Indian creator to access pay timeline scores, creative freedom ratings, and anonymous peer reviews for every brand.</p>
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
              <Link href="/brands/red-flags" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">
                Red-flagged brands
              </Link>
              <Link href="/brands/category/beauty" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">Beauty</Link>
              <Link href="/brands/category/fashion" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">Fashion</Link>
              <Link href="/brands/category/food-beverage" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">Food & Beverage</Link>
              <Link href="/brands/category/tech-gadgets" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">Tech & Gadgets</Link>
              <Link href="/brands" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">All brands</Link>
            </div>
          </section>

        </div>
      </div>
    </>
  )
}
