import type { MetadataRoute } from 'next'
import { createAdminClient } from '@/lib/supabase/admin'

// Generated at request time (Next.js will cache between requests).
// Includes all static public pages + every brand detail page.
//
// Verify after deploy at: https://vouchtribe.example.invalid/sitemap.xml

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://vouchtribe.example.invalid'

  const categorySlugs = [
    'beauty', 'fashion', 'food-beverage', 'tech-gadgets', 'lifestyle-wellness',
    'entertainment-media', 'fintech', 'home-living', 'travel-hospitality',
    'auto-mobility', 'edtech', 'kids-baby', 'other',
  ]

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/brands`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/brands/top-rated`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/brands/red-flags`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.85 },
    ...categorySlugs.map((slug) => ({
      url: `${baseUrl}/brands/category/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    })),
    { url: `${baseUrl}/how-it-works`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/for-brands`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/founding-members`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/apply`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/guidelines`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/terms`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${baseUrl}/privacy`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${baseUrl}/grievance`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
  ]

  // Dynamic brand detail pages - admin client because RLS on brands hides
  // PII columns from anon, and at sitemap-gen time we have no session.
  // We only select non-PII columns (slug, total_reviews - for ordering).
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return staticRoutes
  const supabase = createAdminClient()
  const { data: brands } = await supabase
    .from('brands')
    .select('slug, total_reviews')
    .order('total_reviews', { ascending: false })

  const brandRoutes: MetadataRoute.Sitemap = (brands ?? []).map((brand) => ({
    url: `${baseUrl}/brands/${brand.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  return [...staticRoutes, ...brandRoutes]
}
