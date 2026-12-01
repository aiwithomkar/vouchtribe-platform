import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { sendSlackNotification } from '@/lib/slack'
import { slugify } from '@/lib/slug'

export async function POST(request: Request) {
  const body = await request.json()
  const { brand_id, brand_name, rep_name, rep_email, rep_role, brand_website, password } = body

  if (!rep_name || !rep_email || !rep_role) {
    return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
  }

  const adminClient = createAdminClient()

  // Check if the request comes from an authenticated user
  const supabase = await createClient()
  const { data: { user: sessionUser } } = await supabase.auth.getUser()

  // ── Resolve or create brand ──
  let finalBrandId = brand_id
  if (!finalBrandId && brand_name) {
    const slug = slugify(brand_name)
    const { data: existing } = await adminClient
      .from('brands').select('id').eq('slug', slug).single()

    if (existing) {
      finalBrandId = existing.id
    } else {
      const { data: newBrand } = await adminClient
        .from('brands')
        .insert({ name: brand_name, slug, website: brand_website })
        .select('id').single()
      finalBrandId = newBrand?.id
    }
  }

  if (!finalBrandId) {
    return NextResponse.json({ error: 'Brand is required' }, { status: 400 })
  }

  // ── Check if brand is already claimed ──
  // Also pull `name` here so the downstream Slack notification doesn't need
  // a second round-trip just to display it.
  const { data: brand } = await adminClient
    .from('brands').select('name, is_claimed').eq('id', finalBrandId).single()

  if (brand?.is_claimed) {
    return NextResponse.json({ error: 'This brand has already been claimed' }, { status: 409 })
  }

  // ── Check for existing pending claim on this brand ──
  const { data: existingClaim } = await adminClient
    .from('brand_claims').select('id').eq('brand_id', finalBrandId).eq('status', 'pending').single()

  if (existingClaim) {
    return NextResponse.json({ error: 'A claim for this brand is already under review' }, { status: 409 })
  }

  let userId: string

  if (sessionUser) {
    // ── AUTHENTICATED USER - skip account creation ──
    userId = sessionUser.id

    // Check if they already have a profile
    const { data: existingProfile } = await adminClient
      .from('profiles').select('id, role').eq('id', userId).single()

    if (!existingProfile) {
      // No profile yet (shouldn't happen normally, but handle it)
      await adminClient.from('profiles').insert({
        id: userId,
        instagram_handle: `brand_${finalBrandId.slice(0, 8)}`,
        platform: 'instagram',
        niche: ['Brand'],
        follower_band: '10k_50k',
        city: 'N/A',
        role: 'brand_rep',
      })
    }
    // If they have a profile with role member/full_member, DON'T change it.
    // The brand portal layout will check for approved claims regardless of role.

  } else {
    // ── UNAUTHENTICATED USER - create account ──
    if (!password || password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
    }

    // Check if email is already registered
    const { data: existingUsers } = await adminClient.auth.admin.listUsers({ perPage: 1000 })
    const emailTaken = existingUsers?.users?.some(u => u.email === rep_email)
    if (emailTaken) {
      return NextResponse.json({ error: 'An account with this email already exists. Log in instead.' }, { status: 409 })
    }

    const { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
      email: rep_email,
      password,
      email_confirm: true,
    })

    if (authError) {
      return NextResponse.json({ error: 'Could not create account - try again?' }, { status: 500 })
    }

    userId = authUser.user.id

    // Create brand_rep profile
    const { error: profileError } = await adminClient.from('profiles').insert({
      id: userId,
      instagram_handle: `brand_${finalBrandId.slice(0, 8)}`,
      platform: 'instagram',
      niche: ['Brand'],
      follower_band: '10k_50k',
      city: 'N/A',
      role: 'brand_rep',
    })

    if (profileError) {
      await adminClient.auth.admin.deleteUser(userId)
      return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 })
    }
  }

  // ── Create the brand claim ──
  const { error: claimError } = await adminClient.from('brand_claims').insert({
    brand_id: finalBrandId,
    rep_name,
    rep_email,
    rep_role,
    brand_website,
  })

  if (claimError) {
    return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 })
  }

  // Notify the team in Slack. Fires after the brand_claim row lands;
  // status is `pending` by default - admin still needs to approve via
  // /admin/brand-claims before the brand is actually claimed.
  const brandDisplayName = brand?.name ?? brand_name ?? 'unknown'
  await sendSlackNotification(
    '🏷️ *Brand claim submitted*',
    {
      'Brand': brandDisplayName,
      'Claimed by': `${rep_name} (${rep_email})`,
      'Role': rep_role,
      'Submitted at': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    },
  )

  return NextResponse.json({ success: true })
}
