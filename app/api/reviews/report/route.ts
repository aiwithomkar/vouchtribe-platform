import { createClient } from '@/lib/supabase/server'
import { checkRateLimit } from "@/lib/rate-limit"
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { allowed } = checkRateLimit(user.id)
  if (!allowed) return NextResponse.json({ error: 'Slow down! Try again in a minute.' }, { status: 429 })

  const { review_id, reason, details } = await request.json()

  if (!review_id || !reason) {
    return NextResponse.json({ error: 'Review ID and reason are required' }, { status: 400 })
  }

  const { error } = await supabase.from('review_reports').insert({
    review_id,
    reporter_id: user.id,
    reason,
    details: details || null,
  })

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'You have already reported this review' }, { status: 409 })
    }
    console.error(error); return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
