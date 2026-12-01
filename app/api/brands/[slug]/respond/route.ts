import { createClient } from '@/lib/supabase/server'
import { checkRateLimit } from "@/lib/rate-limit"
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const { review_id, response_text } = await request.json()

  if (!review_id || !response_text) {
    return NextResponse.json({ error: 'Review ID and response text are required' }, { status: 400 })
  }

  if (response_text.length > 200) {
    return NextResponse.json({ error: 'Response must be under 200 characters' }, { status: 400 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { allowed } = checkRateLimit(user.id)
  if (!allowed) return NextResponse.json({ error: 'Slow down! Try again in a minute.' }, { status: 429 })

  const { data: brand } = await supabase
    .from('brands')
    .select('id, name, claimed_by')
    .eq('slug', slug)
    .single()

  if (!brand || brand.claimed_by !== user.id) {
    return NextResponse.json({ error: 'You can only respond to reviews on your own brand' }, { status: 403 })
  }

  // AI moderation on brand response
  if (process.env.OPENAI_API_KEY) {
    try {
      const modRes = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/moderation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experience_summary: response_text,
          brand_name: `Brand response from ${brand.name}`,
        }),
      })
      const modResult = await modRes.json()
      if (modResult.flagged && modResult.flags.some((f: { severity: string }) => f.severity === 'high')) {
        return NextResponse.json({
          error: 'Your response was flagged for review. Please revise - avoid personal attacks, threats, or defamatory language.',
          flags: modResult.flags,
        }, { status: 422 })
      }
    } catch {
      // Don't block on moderation failure
    }
  }

  const adminClient = createAdminClient()
  const { error } = await adminClient.from('reviews').update({
    brand_response: response_text,
    brand_responded_at: new Date().toISOString(),
  }).eq('id', review_id).eq('brand_id', brand.id)

  if (error) { console.error(error); return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 }) }

  // #18 - Notify the reviewer that the brand responded
  const { data: review } = await adminClient
    .from('reviews')
    .select('reviewer_id')
    .eq('id', review_id)
    .single()

  if (review) {
    await adminClient.from('notifications').insert({
      user_id: review.reviewer_id,
      type: 'brand_responded',
      payload: {
        message: `${brand.name} responded to your review`,
        brand_slug: slug,
        review_id,
      },
    })
  }

  return NextResponse.json({ success: true })
}
