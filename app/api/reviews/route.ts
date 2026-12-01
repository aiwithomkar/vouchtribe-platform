import { createClient } from '@/lib/supabase/server'
import { checkRateLimit } from "@/lib/rate-limit"
import { createAdminClient } from '@/lib/supabase/admin'
import { slugify } from '@/lib/slug'
import { NextResponse } from 'next/server'
import { sendAccessUnlocked, sendRedFlagAlert, sendReviewApproved } from '@/lib/email/resend'
import { sendSlackNotification } from '@/lib/slack'
import { getUserEmail } from '@/lib/email/get-user-email'
import { checkAutoApproval } from '@/lib/auto-approve'
import { loadPlatformSettings } from '@/lib/platform-settings'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })
  }

  const { allowed } = checkRateLimit(user.id)
  if (!allowed) return NextResponse.json({ error: 'Slow down! Try again in a minute.' }, { status: 429 })

  // Get member profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, follower_band, niche, role')
    .eq('id', user.id)
    .single()

  if (!profile || !['member', 'full_member', 'admin'].includes(profile.role)) {
    return NextResponse.json({ error: 'Not authorized to submit reviews' }, { status: 403 })
  }

  const body = await request.json()

  const adminClient = createAdminClient()

  // If brand doesn't exist, create it
  let brandId = body.brand_id
  if (!brandId && body.brand_name) {
    const slug = slugify(body.brand_name)
    const { data: existing } = await adminClient
      .from('brands')
      .select('id')
      .eq('slug', slug)
      .single()

    if (existing) {
      brandId = existing.id
    } else {
      const { data: newBrand } = await adminClient
        .from('brands')
        .insert({ name: body.brand_name, slug })
        .select('id')
        .single()
      brandId = newBrand?.id
    }
  }

  if (!brandId) {
    return NextResponse.json({ error: 'Brand is required' }, { status: 400 })
  }

  // Server-side length validation
  if (!body.experience_summary || body.experience_summary.length < 50 || body.experience_summary.length > 500) {
    return NextResponse.json({ error: 'Review must be at least 50 characters.' }, { status: 400 })
  }

  // Submit review
  const { data: review, error } = await adminClient.from('reviews').insert({
    reviewer_id: user.id,
    brand_id: brandId,
    reviewer_follower_band: profile.follower_band,
    reviewer_niche: profile.niche,
    collab_platform: body.collab_platform || null,
    followers_at_collab: body.followers_at_collab || null,
    collab_source: body.collab_source || null,
    collab_type: body.collab_type,
    collab_month: parseInt(body.collab_month),
    collab_year: parseInt(body.collab_year),
    deliverables: body.deliverables,
    rate_band: body.rate_band,
    rating_pay_timeline: body.rating_pay_timeline,
    rating_creative_freedom: body.rating_creative_freedom,
    rating_brief_clarity: body.rating_brief_clarity,
    rating_communication: body.rating_communication,
    rating_overall: body.rating_overall,
    would_work_again: body.would_work_again,
    experience_summary: body.experience_summary,
    contract_red_flags: body.contract_red_flags ?? [],
    evidence_urls: body.evidence_urls ?? [],
    status: 'pending',
  }).select().single()

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'You have already reviewed this brand' }, { status: 409 })
    }
    console.error(error); return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 })
  }

  // Notify the team in Slack. Fires after the insert succeeded but before
  // downstream side-effects (red-flag check, auto-approve, AI moderation)
  // so the team sees the submission even if a later step throws.
  await sendSlackNotification(
    '⭐ *New review submitted*',
    {
      'Brand': body.brand_name ?? body.brand_id ?? 'unknown',
      'Overall rating': `${body.rating_overall ?? '?'}/5`,
      'Collab type': body.collab_type ?? 'unknown',
      'Would work again': body.would_work_again ?? 'unknown',
      'Review': body.experience_summary
        ? body.experience_summary.slice(0, 280) + (body.experience_summary.length > 280 ? '…' : '')
        : 'No summary provided',
      'Submitted at': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    },
  )

  // Check red flag - if newly flagged, notify all reviewers of that brand
  const { data: brandBefore } = await adminClient.from('brands').select('is_red_flagged, name, slug').eq('id', brandId).single()
  await adminClient.rpc('check_red_flag', { brand_uuid: brandId })
  try { await adminClient.rpc('check_brand_improvement', { brand_uuid: brandId }) } catch { /* function may not exist yet */ }
  const { data: brandAfter } = await adminClient.from('brands').select('is_red_flagged').eq('id', brandId).single()

  if (brandBefore && !brandBefore.is_red_flagged && brandAfter?.is_red_flagged) {
    // Brand just got flagged - notify all reviewers
    const { data: reviewers } = await adminClient
      .from('reviews')
      .select('reviewer_id')
      .eq('brand_id', brandId)
      .eq('is_removed', false)

    if (reviewers) {
      const uniqueReviewerIds = [...new Set(reviewers.map(r => r.reviewer_id))]
      await adminClient.from('notifications').insert(
        uniqueReviewerIds.map(rid => ({
          user_id: rid,
          type: 'red_flag_alert',
          payload: { message: `${brandBefore.name} has been red-flagged for payment issues`, brand_slug: brandBefore.slug },
        }))
      )
      // Send red flag alert emails - gated on per-user notification preference.
      // sendRedFlagAlert checks profiles.notification_preferences.red_flag_alerts
      // and silently skips if the user opted out. Pass `rid` (the reviewer's
      // profile id) so the preference lookup can find their row.
      for (const rid of uniqueReviewerIds) {
        const email = await getUserEmail(rid)
        if (email) {
          await sendRedFlagAlert(email, brandBefore.name, brandBefore.slug, rid)
            .catch((err) => { console.error('[sendRedFlagAlert]:', err) })
        }
      }
    }
  }

  // Check if member just unlocked full access (N reviews → full_member)
  const platformSettings = await loadPlatformSettings()
  const { data: updatedProfile } = await adminClient
    .from('profiles')
    .select('review_count, role')
    .eq('id', user.id)
    .single()

  if (updatedProfile?.review_count === platformSettings.reviews_for_full_access && updatedProfile?.role === 'full_member') {
    // Get email from auth user
    const { data: { user: authUser } } = await adminClient.auth.admin.getUserById(user.id)
    if (authUser?.email) {
      await sendAccessUnlocked(authUser.email).catch(() => {})
    }
  }

  // Run AI moderation if configured
  if (process.env.OPENAI_API_KEY) {
    try {
      const modRes = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/moderation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experience_summary: body.experience_summary,
          brand_name: body.brand_name,
        }),
      })
      const modResult = await modRes.json()
      if (modResult.flagged) {
        // Store flags for admin review - don't block the review
        await adminClient.from('notifications').insert({
          user_id: user.id,
          type: 'review_flagged_by_ai',
          payload: { review_id: review.id, flags: modResult.flags },
        })
      }
    } catch {
      // AI moderation failure shouldn't block review submission
    }
  }

  // Auto-approval engine
  let aiFlags: { type: string }[] = []
  if (process.env.OPENAI_API_KEY) {
    try {
      const modCheckRes = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/moderation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ experience_summary: body.experience_summary, brand_name: body.brand_name }),
      })
      const modCheckResult = await modCheckRes.json()
      if (modCheckResult.flags) aiFlags = modCheckResult.flags
    } catch { /* ignore */ }
  }

  const shouldApprove = await checkAutoApproval(
    {
      experience_summary: body.experience_summary,
      collab_type: body.collab_type,
      rating_overall: body.rating_overall,
      reviewer_niche: profile.niche,
      reviewer_follower_band: profile.follower_band,
    },
    user.id,
    aiFlags
  )

  if (shouldApprove) {
    await adminClient.from('reviews').update({ status: 'approved' }).eq('id', review.id)
    // Trigger score recalculation by touching the review
    await adminClient.from('reviews').update({ updated_at: new Date().toISOString() }).eq('id', review.id)
    // Notify creator + email
    await adminClient.from('notifications').insert({
      user_id: user.id,
      type: 'review_approved',
      payload: { message: `Your review for ${body.brand_name} has been approved and is now live.`, review_id: review.id },
    })
    const approvedEmail = await getUserEmail(user.id)
    if (approvedEmail) await sendReviewApproved(approvedEmail, body.brand_name).catch(() => {})
  }

  return NextResponse.json({ success: true, review_id: review.id })
}
