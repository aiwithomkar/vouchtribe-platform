import { createAdminClient } from '@/lib/supabase/admin'
import { slugify } from '@/lib/slug'
import { NextResponse } from 'next/server'

// POST: Create a new brand (when submitting a review for an unlisted brand)
export async function POST(request: Request) {
  const { name, category } = await request.json()

  if (!name) {
    return NextResponse.json({ error: 'Brand name is required' }, { status: 400 })
  }

  const slug = slugify(name)
  const supabase = createAdminClient()

  // Check if brand already exists
  const { data: existing } = await supabase
    .from('brands')
    .select('id, name, slug')
    .eq('slug', slug)
    .single()

  if (existing) {
    return NextResponse.json(existing)
  }

  const { data: brand, error } = await supabase
    .from('brands')
    .insert({ name, slug, category: category || null })
    .select()
    .single()

  if (error) {
    console.error(error); return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 })
  }

  return NextResponse.json(brand)
}
