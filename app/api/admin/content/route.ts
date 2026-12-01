import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'

// GET: Fetch all site content
export async function GET() {
  const supabase = await createClient()
  const { data } = await supabase.from('site_content').select('key, value')

  const content: Record<string, unknown> = {}
  data?.forEach((row: { key: string; value: unknown }) => {
    content[row.key] = row.value
  })

  return NextResponse.json(content)
}

// POST: Save site content (admin only)
export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await request.json()
  const adminClient = createAdminClient()

  // Upsert each content key
  for (const [key, value] of Object.entries(body)) {
    await adminClient.from('site_content').upsert(
      { key, value, updated_at: new Date().toISOString() },
      { onConflict: 'key' }
    )
  }

  return NextResponse.json({ success: true })
}
