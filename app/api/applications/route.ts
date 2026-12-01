import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
import { sendApplicationReceived } from '@/lib/email/resend'
import { sendSlackNotification } from '@/lib/slack'

export async function POST(request: Request) {
  const body = await request.json()
  const { full_name, email, instagram_handle, youtube_channel, platform, niche, follower_band, why_join } = body

  // Platform-aware required-field validation.
  //   instagram → instagram_handle required
  //   youtube   → youtube_channel required
  //   both      → both required
  const needsInstagram = platform === 'instagram' || platform === 'both'
  const needsYouTube = platform === 'youtube' || platform === 'both'

  if (
    !full_name || !email || !platform || !follower_band ||
    (needsInstagram && !instagram_handle) ||
    (needsYouTube && !youtube_channel)
  ) {
    return NextResponse.json({ error: 'All required fields must be filled' }, { status: 400 })
  }

  // Niche is no longer required at apply time - it's filled in by the
  // admin or member after approval. Default to [] so the column (NOT NULL)
  // accepts the insert. If a future client sends a non-array, normalize.
  const safeNiche = Array.isArray(niche) ? niche : []

  // Verify Turnstile captcha
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY
  if (turnstileSecret) {
    if (!body.turnstile_token) {
      return NextResponse.json({ error: 'Please complete the captcha.' }, { status: 400 })
    }
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: turnstileSecret, response: body.turnstile_token }),
    })
    const verifyData = await verifyRes.json()
    if (!verifyData.success) {
      return NextResponse.json({ error: 'Captcha verification failed. Please try again.' }, { status: 400 })
    }
  }

  const supabase = createAdminClient()

  // Cooldown-aware email check.
  //
  // applications.email has a UNIQUE constraint (see 0001_initial_schema.sql),
  // so we can't have two rows for the same email - the user either has zero
  // rows, one active row (pending/dm_sent/verified), or one rejected row.
  //
  // Behavior:
  //   - active row → block always (already applying or already in)
  //   - rejected row inside 30 days → block with days-left message
  //   - rejected row past 30 days → DELETE the old row to free the UNIQUE
  //     slot, then proceed to insert a fresh application below
  //
  // maybeSingle() returns data: null instead of throwing when zero rows
  // match - cleaner than wrapping in a try/catch for a normal "no row" case.
  const { data: existing } = await supabase
    .from('applications')
    .select('id, status, created_at')
    .eq('email', email)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (existing) {
    if (existing.status === 'pending' || existing.status === 'dm_sent' || existing.status === 'verified') {
      return NextResponse.json(
        { error: 'This email has already been used to apply.' },
        { status: 409 }
      )
    }

    if (existing.status === 'rejected') {
      const daysSinceRejection = (Date.now() - new Date(existing.created_at).getTime()) / (1000 * 60 * 60 * 24)
      if (daysSinceRejection < 30) {
        const daysLeft = Math.ceil(30 - daysSinceRejection)
        return NextResponse.json(
          { error: `You can reapply ${daysLeft} day${daysLeft === 1 ? '' : 's'} after your previous application was reviewed.` },
          { status: 409 }
        )
      }
      // Past cooldown - delete old rejected row so the new one can take
      // its UNIQUE email slot.
      await supabase.from('applications').delete().eq('id', existing.id)
    }
  }

  // Safe handle: used as the instagram_handle value stored in the DB (NOT NULL).
  // For Instagram/both applicants this is their real handle.
  // For YouTube-only applicants there is no Instagram handle — use a prefixed
  // placeholder derived from their YouTube channel so the NOT NULL constraint
  // is satisfied and the value is unique per applicant.
  const cleanHandle = instagram_handle
    ? instagram_handle.replace('@', '').toLowerCase()
    : `youtube:${(youtube_channel ?? '').replace(/^@/, '').toLowerCase()}`

  // Handle uniqueness checks only apply to real Instagram handles.
  // YouTube-only applicants skip these — their placeholder is inherently
  // unique (derived from their channel) and has no meaning in the handle index.
  if (instagram_handle) {
    const { data: handleExists } = await supabase
      .from('applications')
      .select('id')
      .eq('instagram_handle', cleanHandle)
      .single()

    if (handleExists) {
      return NextResponse.json({ error: 'This handle is already registered.' }, { status: 409 })
    }

    const { data: memberExists } = await supabase
      .from('profiles')
      .select('id')
      .eq('instagram_handle', cleanHandle)
      .single()

    if (memberExists) {
      return NextResponse.json({ error: 'This handle is already registered.' }, { status: 409 })
    }
  }

  // founding_member is decided at approval time, not here - see the 'verify'
  // action in app/api/admin/applications/[id]/route.ts. We insert `false` as
  // a placeholder so the column is non-null; the real decision (counting
  // profiles.is_founding_member against the threshold) happens when the admin
  // actually grants the seat.
  const { error } = await supabase.from('applications').insert({
    full_name,
    email,
    instagram_handle: cleanHandle,
    youtube_channel: youtube_channel ?? null,
    platform,
    niche: safeNiche,
    follower_band,
    why_join,
    founding_member: false,
  })

  if (error) {
    console.error(error); return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 })
  }

  // Send confirmation email
  await sendApplicationReceived(email).catch(() => {})

  // Slack notification — show the right identifier per platform so the team
  // sees a useful value regardless of whether it's an Instagram or YouTube applicant.
  const displayHandle = instagram_handle
    ? `@${instagram_handle.replace('@', '')}`
    : (youtube_channel ?? 'unknown')
  const nicheDisplay = Array.isArray(safeNiche) && safeNiche.length > 0
    ? safeNiche.join(', ')
    : 'not specified'
  await sendSlackNotification(
    '🙋 *New creator application*',
    {
      [instagram_handle ? 'Instagram' : 'YouTube']: displayHandle,
      'Email': email,
      'Niche': nicheDisplay,
      'Followers': follower_band,
      'Applied at': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    },
  )

  return NextResponse.json({ success: true })
}
