import { createClient } from '@/lib/supabase/server'
import { checkRateLimit } from "@/lib/rate-limit"
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { allowed } = checkRateLimit(user.id)
  if (!allowed) return NextResponse.json({ error: 'Slow down! Try again in a minute.' }, { status: 429 })

  const { review_id } = await request.json()
  if (!review_id) return NextResponse.json({ error: 'Review ID required' }, { status: 400 })

  // Check if already upvoted
  const { data: existing } = await supabase
    .from('review_upvotes')
    .select('id')
    .eq('review_id', review_id)
    .eq('member_id', user.id)
    .single()

  if (existing) {
    // Remove upvote (toggle off)
    await supabase.from('review_upvotes').delete().eq('id', existing.id)
    return NextResponse.json({ upvoted: false })
  }

  // Add upvote
  await supabase.from('review_upvotes').insert({ review_id, member_id: user.id })
  return NextResponse.json({ upvoted: true })
}
