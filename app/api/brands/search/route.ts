import { createClient } from '@/lib/supabase/server'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q') ?? ''
  const supabase = await createClient()

  const { data: brands } = await supabase
    .from('brands')
    .select('id, name, slug, category')
    .ilike('name', `%${q}%`)
    .order('total_reviews', { ascending: false })
    .limit(10)

  return NextResponse.json(brands ?? [])
}
