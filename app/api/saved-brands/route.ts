import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { data } = await supabase
    .from('saved_brands')
    .select('brand_id')
    .eq('member_id', user.id)

  return NextResponse.json(data?.map(d => d.brand_id) ?? [])
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { brand_id } = await request.json()

  // Toggle: if exists, delete; if not, insert
  const { data: existing } = await supabase
    .from('saved_brands')
    .select('id')
    .eq('member_id', user.id)
    .eq('brand_id', brand_id)
    .single()

  if (existing) {
    await supabase.from('saved_brands').delete().eq('id', existing.id)
    return NextResponse.json({ saved: false })
  }

  await supabase.from('saved_brands').insert({ member_id: user.id, brand_id })
  return NextResponse.json({ saved: true })
}
