import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
import { logAuditAction } from '@/lib/audit'
import { slugify } from '@/lib/slug'

/**
 * Admin-gated brand creation.
 *
 * Differs from `/api/brands` POST (which is hit by review-submission flow
 * for any authenticated member) in three ways:
 *  - role check (admin only)
 *  - explicit duplicate-slug → 409 (the public route silently returns the
 *    existing brand row, which is correct for the review flow but the wrong
 *    UX for an admin who's deliberately trying to add)
 *  - audit log entry
 *  - accepts `description` and `slug` overrides
 */
export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await request.json()
  const { name, slug: providedSlug, category, website, description } = body

  if (!name || typeof name !== 'string' || !name.trim()) {
    return NextResponse.json({ error: 'Brand name is required' }, { status: 400 })
  }

  // Normalize slug: lowercased, alphanumerics + hyphens only, trimmed.
  // The form sends a slug derived from name; admin can edit before submit.
  // Re-normalize server-side as the trust boundary so a tampered client
  // can't insert "Bad Slug" as `Bad Slug`.
  const rawSlug = (providedSlug && typeof providedSlug === 'string' ? providedSlug : name)
  const slug = slugify(rawSlug)

  if (!slug) {
    return NextResponse.json({ error: 'Slug must contain at least one alphanumeric character' }, { status: 400 })
  }

  if (description && description.length > 200) {
    return NextResponse.json({ error: 'Description must be 200 characters or fewer' }, { status: 400 })
  }

  const adminClient = createAdminClient()

  // Duplicate check by slug (the natural unique key for brands).
  const { data: dup } = await adminClient
    .from('brands')
    .select('id, name')
    .eq('slug', slug)
    .single()

  if (dup) {
    return NextResponse.json(
      { error: `A brand with slug "${slug}" already exists (${dup.name})` },
      { status: 409 }
    )
  }

  const { data: brand, error } = await adminClient
    .from('brands')
    .insert({
      name: name.trim(),
      slug,
      category: category ?? null,
      website: website ?? null,
      description: description ?? null,
      // Defaults explicit to make seed shape obvious. Schema also defaults
      // these but writing them here documents the new-brand baseline.
      total_reviews: 0,
      is_claimed: false,
      is_red_flagged: false,
    })
    .select()
    .single()

  if (error) {
    console.error('[admin/brands POST]', error)
    return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 })
  }

  await logAuditAction(user.id, 'brand_created', 'brands', brand.id, { name: brand.name, slug: brand.slug })

  return NextResponse.json(brand)
}
