import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkRateLimit } from '@/lib/rate-limit'
import { NextResponse } from 'next/server'
import { sendSlackNotification } from '@/lib/slack'
import { loadFreemiumSettings, canBrandAccess } from '@/lib/freemium-settings'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const { review_id, reason } = await request.json()

  // Validation
  if (!review_id || !reason) {
    return NextResponse.json({ error: 'Review ID and reason are required' }, { status: 400 })
  }
  if (reason.length < 20) {
    return NextResponse.json({ error: 'Reason must be at least 20 characters' }, { status: 400 })
  }
  if (reason.length > 1000) {
    return NextResponse.json({ error: 'Reason must be under 1,000 characters' }, { status: 400 })
  }

  // Auth
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  // Rate limit
  const { allowed } = checkRateLimit(user.id)
  if (!allowed) return NextResponse.json({ error: 'Slow down! Try again in a minute.' }, { status: 429 })

  // Freemium gate — dispute_reviews key already exists in BrandFreeFeatures
  // and defaults to free (canBrandAccess returns true when freemium_enabled=false)
  const freemiumSettings = await loadFreemiumSettings()
  if (!canBrandAccess('dispute_reviews', freemiumSettings)) {
    return NextResponse.json({
      error: freemiumSettings.brand_upgrade_message || 'Upgrade required to dispute reviews',
    }, { status: 403 })
  }

  // Ownership — brand must be claimed by this user
  const { data: brand } = await supabase
    .from('brands')
    .select('id, name, claimed_by')
    .eq('slug', slug)
    .single()

  if (!brand || brand.claimed_by !== user.id) {
    return NextResponse.json({ error: 'You can only dispute reviews on your own brand' }, { status: 403 })
  }

  const adminClient = createAdminClient()

  // Confirm review exists and belongs to this brand
  const { data: review } = await adminClient
    .from('reviews')
    .select('id, brand_id')
    .eq('id', review_id)
    .eq('brand_id', brand.id)
    .single()

  if (!review) {
    return NextResponse.json({ error: 'Review not found on this brand' }, { status: 404 })
  }

  // Prevent duplicate disputes — check for any open or under_review dispute on this review
  const { data: existingDispute } = await adminClient
    .from('disputes')
    .select('id')
    .eq('review_id', review_id)
    .in('status', ['open', 'under_review'])
    .maybeSingle()

  if (existingDispute) {
    return NextResponse.json(
      { error: 'A dispute for this review is already in progress' },
      { status: 409 }
    )
  }

  // Insert dispute.
  // NOTE: reviewer_evidence_urls is the REVIEWER's rebuttal field (used by admin flow
  // when reviewer responds to the dispute). Brand evidence goes in the reason text.
  const { error: disputeError } = await adminClient.from('disputes').insert({
    review_id,
    brand_id: brand.id,
    submitted_by: user.id,
    reason,
    status: 'open',
  })

  if (disputeError) {
    console.error('[dispute] insert failed:', disputeError.message)
    return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 })
  }

  // Flag the review as under dispute.
  // The review stays visible and stays counted in all averages — only the flag changes.
  // Do NOT touch is_removed or any scoring column.
  const { error: updateError } = await adminClient
    .from('reviews')
    .update({ is_under_dispute: true })
    .eq('id', review_id)

  if (updateError) {
    console.error('[dispute] review flag update failed:', updateError.message)
    // Non-fatal — dispute row exists, admin can still act. Log and continue.
  }

  // Slack alert for admin — a dispute needs attention
  await sendSlackNotification(
    '⚠️ *Brand dispute filed — needs review*',
    {
      'Brand': brand.name,
      'Review ID': review_id,
      'Filed by': user.email ?? user.id,
      'Filed at': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      'Reason (preview)': reason.slice(0, 120) + (reason.length > 120 ? '…' : ''),
    },
  ).catch(() => {}) // Non-fatal

  // No reviewer notification here — the admin start_review action handles that,
  // which avoids double-notifying and keeps the reviewer experience consistent
  // with disputes triggered by any pathway.

  return NextResponse.json({ success: true })
}
