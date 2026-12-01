import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Metadata } from 'next'

const BASE_URL = 'https://vouchtribe.example.invalid'

export const CATEGORY_MAP: Record<string, string> = {
  'beauty': 'Beauty',
  'fashion': 'Fashion',
  'food-beverage': 'Food & Beverage',
  'tech-gadgets': 'Tech & Gadgets',
  'lifestyle-wellness': 'Lifestyle & Wellness',
  'entertainment-media': 'Entertainment & Media',
  'fintech': 'Fintech',
  'home-living': 'Home & Living',
  'travel-hospitality': 'Travel & Hospitality',
  'auto-mobility': 'Auto & Mobility',
  'edtech': 'Edtech',
  'kids-baby': 'Kids & Baby',
  'other': 'Other',
}

const CATEGORY_COPY: Record<string, string> = {
  'Beauty': `The beauty industry in India is one of the most active spaces for influencer marketing — and one of the most opaque. From skincare D2C startups to legacy cosmetics labels, brands in this category span every price point and collaboration style. Indian creators working in beauty consistently report wide variation in brief quality, payment timelines, and creative freedom. Before you pitch or accept a collab, knowing how a brand has treated other creators matters as much as the product itself. VouchTribe tracks what most brand directories skip: whether they paid on time, how much creative control they allowed, how clearly they communicated deliverables, and whether other creators would work with them again.`,
  'Fashion': `Fashion collabs in India range from quick gifting partnerships to high-production paid campaigns, but the industry's informal norms around payment and usage rights leave creators exposed. Brands routinely under-specify exclusivity windows, request unlimited content rights, and delay payments beyond agreed timelines. Indian fashion creators — from micro-influencers in Tier 2 cities to established OOTDs with 500K+ followers — have shared their experiences on VouchTribe so you can check a brand's track record before signing anything. This directory lists fashion brands by community reputation, not by marketing spend.`,
  'Food & Beverage': `Food and beverage is the fastest-growing category for creator collabs in India, fuelled by D2C brands, cloud kitchens, and health-food startups looking for authentic voices. The briefing standards vary enormously — some brands come with detailed shot lists and timely approvals; others change directions mid-campaign and slow-walk invoices. VouchTribe surfaces what Indian food creators actually experienced: how organised the brief was, how fast the brand responded to content submissions, and whether the payment arrived on time. Use this list to research brands before you create — not after.`,
  'Tech & Gadgets': `Tech brand collabs often involve longer lead times, stricter usage rights, and higher production expectations than lifestyle categories. Indian creators in the tech space report frequent brief revisions, overlapping embargo periods, and inconsistent communication from brand-side teams. Whether you're reviewing audio gear, smartphones, or smart-home devices, knowing a brand's collaboration history — not just their product specs — is essential before committing. VouchTribe aggregates creator-verified reputation data on tech brands operating in the Indian market.`,
  'Lifestyle & Wellness': `Lifestyle and wellness is a broad umbrella — personal care, fitness supplements, mental wellness apps, and more — and it's where creator briefs tend to be the least standardised. Indian creators in this space frequently encounter brands that are enthusiastic at pitch stage but vague about deliverables, slow to approve content, and even slower to pay. VouchTribe tracks real collab experiences so you can distinguish the brands that treat creators as partners from those that treat them as ad inventory.`,
  'Entertainment & Media': `Entertainment and media brands — OTT platforms, gaming studios, music labels, and streaming services — run some of the most creatively stimulating collabs in the market and some of the most frustrating. Deliverable scope tends to expand after agreements are signed, approval chains are long, and payment structures are complex. Indian creators who have worked with entertainment brands on VouchTribe have shared the full picture: what the brief looked like, how the brand communicated, and whether the experience was worth repeating.`,
  'Fintech': `Fintech brands pay well — and they know it. But high fees often come with strict compliance requirements, heavy script oversight, and lengthy legal review cycles that squeeze creative freedom almost to zero. Indian finance creators frequently describe fintech collabs as high-effort and low-autonomy. VouchTribe lets you check what other creators experienced with a specific brand before deciding whether the rate is worth the restrictions. Always verify what content rights and compliance requirements apply before you accept a fintech brief.`,
  'Home & Living': `Home and living brands in India have grown rapidly alongside interior design content on YouTube and Instagram. Gifted collabs are common, but gifted does not always mean straightforward — creators report mismatched product quality, unclear usage rights, and unresponsive brand contacts after content goes live. VouchTribe tracks the creator side of these relationships so you can research a brand's real reputation before a gifted collab turns into an unpaid commitment.`,
  'Travel & Hospitality': `Travel and hospitality collabs — hotel stays, airline partnerships, and destination campaigns — are among the most coveted and the most misunderstood. Complimentary stays do not always include usage rights, promised media fees sometimes disappear after the stay, and post-trip approval cycles drag on for weeks. Indian travel creators use VouchTribe to share what a brand's collab process actually looks like end-to-end, so the next creator can make an informed decision before accepting the room.`,
  'Auto & Mobility': `Auto brands in India run some of the most structured influencer programmes in the market, but that structure cuts both ways. Tight script approval, mandatory usage rights clauses, and long payment cycles are common. Electric vehicle and mobility startups are newer to creator marketing and often improvise their collab process in ways that create friction. VouchTribe surfaces the experiences of Indian automotive creators so you know what to expect before you agree to a test drive campaign.`,
  'Edtech': `Edtech brands scaled their creator marketing aggressively during the pandemic and pulled back just as fast — leaving many creators with pending payments and no recourse. The sector still offers active collab opportunities, but trust has been damaged. VouchTribe tracks creator experiences with Indian edtech brands so you can verify a brand's current reputation before promoting their product to your audience. Pay timeline and communication scores are especially important to check here.`,
  'Kids & Baby': `Kids and baby brands attract creators across parenting, family lifestyle, and educational content — and they come with their own set of content restrictions and audience sensitivities. Indian parenting creators report widely varying experiences: some brands have clear briefs and fast payments, others produce vague guidelines and disappear after content is delivered. VouchTribe lets you research how other creators in this space were treated before you commit your audience's trust to a brand you haven't worked with.`,
  'Other': `Not every Indian brand fits neatly into a single category. This section covers brands that operate across multiple verticals or in niches not captured elsewhere in the VouchTribe directory. The same principles apply: creators have shared their real collab experiences — pay timelines, brief clarity, creative freedom, and communication — so you can research before you pitch. Browse the list below to find brands outside the main categories and check their community reputation.`,
}

const CATEGORY_FAQS: Record<string, { q: string; a: string }[]> = {
  default: [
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
      q: 'How are brands rated on VouchTribe?',
      a: 'Verified Indian creators submit anonymous reviews after completing a brand collaboration. Each review scores the brand on pay timelines, creative freedom, brief clarity, communication, and overall experience. Ratings are aggregated across all reviews and updated as new ones come in.',
    },
    {
      q: 'Who can see the full ratings?',
      a: 'Full ratings, review breakdowns, and individual creator feedback are visible to VouchTribe members — verified Indian creators who have joined the platform. This keeps the data high-quality and protects the community from misuse.',
    },
    {
      q: 'How do I add my own collab review?',
      a: 'Apply to join VouchTribe as a verified creator. Once approved, you can submit anonymous reviews for any brand you have collaborated with. Your review contributes to the community\'s collective knowledge and helps other creators make informed decisions.',
    },
  ],
}

function getFaqs(cat: string): { q: string; a: string }[] {
  return CATEGORY_FAQS[cat] ?? CATEGORY_FAQS['default']
}

export function generateStaticParams() {
  return Object.keys(CATEGORY_MAP).map((cat) => ({ cat }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cat: string }>
}): Promise<Metadata> {
  const { cat } = await params
  const category = CATEGORY_MAP[cat]
  if (!category) return {}

  const title = `Best ${category} Brands for Creator Collabs in India | VouchTribe`
  const description = `Discover ${category} brands that Indian creators have worked with. VouchTribe tracks pay timelines, creative freedom, and communication — join to see full ratings.`

  return {
    title,
    description,
    keywords: [`${category} brand collabs India`, `${category} influencer marketing India`, 'creator brand reviews India', 'VouchTribe'],
    alternates: { canonical: `${BASE_URL}/brands/category/${cat}` },
    openGraph: {
      title,
      description,
      url: `${BASE_URL}/brands/category/${cat}`,
      siteName: 'VouchTribe',
      type: 'website',
    },
  }
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ cat: string }>
}) {
  const { cat } = await params
  const category = CATEGORY_MAP[cat]
  if (!category) notFound()

  const supabase = createAdminClient()
  const { data: brands } = await supabase
    .from('brands')
    .select('name, slug, category')
    .eq('category', category)
    .order('name')

  const faqs = getFaqs(cat)
  const editorialCopy = CATEGORY_COPY[category] ?? CATEGORY_COPY['other']
  const otherCategories = Object.entries(CATEGORY_MAP).filter(([slug]) => slug !== cat)

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${category} brands for creator collabs in India`,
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
    mainEntity: faqs.map(({ q, a }) => ({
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
            <span className="text-stone-700">{category}</span>
          </nav>

          {/* Header */}
          <h1 className="font-serif-display text-4xl md:text-5xl text-stone-900 mb-4">
            Best {category} brands for creator collabs in India
          </h1>

          {/* Editorial intro */}
          <p className="text-stone-600 text-lg leading-relaxed mb-10 max-w-3xl">
            {editorialCopy}
          </p>

          {/* Brand grid */}
          {brands && brands.length > 0 ? (
            <>
              <p className="text-sm text-stone-500 mb-4">{brands.length} {brands.length === 1 ? 'brand' : 'brands'} in {category}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-14">
                {brands.map((brand) => (
                  <div key={brand.slug} className="rounded-xl border border-border bg-white p-5 flex flex-col gap-3">
                    <div>
                      <p className="font-semibold text-stone-900 text-base leading-tight">{brand.name}</p>
                      {brand.category && (
                        <span className="inline-block mt-1.5 text-xs font-medium bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">
                          {brand.category}
                        </span>
                      )}
                    </div>
                    <Link
                      href="/apply"
                      className="text-xs font-medium text-[#1F4F35] hover:underline mt-auto"
                    >
                      Apply to see ratings →
                    </Link>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-border bg-white p-8 text-center mb-14">
              <p className="text-stone-500 text-sm">No brands in this category yet.</p>
              <p className="text-stone-400 text-xs mt-1">Check back as the community grows.</p>
            </div>
          )}

          {/* CTA */}
          <div className="rounded-2xl bg-[#1F4F35] text-white p-8 text-center mb-14">
            <h2 className="text-xl font-bold mb-2">Want to see how creators rated these brands?</h2>
            <p className="text-white/80 text-sm mb-5">Join VouchTribe as a verified Indian creator to access full ratings, pay timeline scores, and anonymous peer reviews.</p>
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
              {faqs.map(({ q, a }) => (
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

          {/* Internal links to other categories */}
          <section>
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-3">Browse other categories</h2>
            <div className="flex flex-wrap gap-2">
              {otherCategories.map(([slug, label]) => (
                <Link
                  key={slug}
                  href={`/brands/category/${slug}`}
                  className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors"
                >
                  {label}
                </Link>
              ))}
              <Link href="/brands/top-rated" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">
                Top Rated
              </Link>
              <Link href="/brands/red-flags" className="text-sm px-3 py-1.5 rounded-full border border-border text-stone-600 hover:border-[#1F4F35] hover:text-[#1F4F35] transition-colors">
                Red Flags
              </Link>
            </div>
          </section>

        </div>
      </div>
    </>
  )
}
