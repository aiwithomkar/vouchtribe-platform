import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { sendSlackNotification } from '@/lib/slack'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const { action } = body

  // Verify admin
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const adminClient = createAdminClient()

  const { data: claim } = await adminClient
    .from('brand_claims')
    .select('*, brands(name)')
    .eq('id', id)
    .single()

  if (!claim) return NextResponse.json({ error: 'Claim not found' }, { status: 404 })

  const brandName = (claim as unknown as { brands: { name: string } | null }).brands?.name ?? 'unknown'

  if (action === 'approve') {
    // Find the brand rep's profile by matching their email to the claim's rep_email
    const { data: authUsers } = await adminClient.auth.admin.listUsers({ perPage: 1000 })
    const repUser = authUsers?.users?.find(u => u.email === claim.rep_email)

    if (!repUser) {
      return NextResponse.json({ error: 'Brand rep account not found. They need to submit a claim at /claim-brand first.' }, { status: 400 })
    }

    // Update brand as claimed
    await adminClient.from('brands').update({
      is_claimed: true,
      claimed_by: repUser.id,
      claimed_at: new Date().toISOString(),
    }).eq('id', claim.brand_id)

    // Update claim status
    await adminClient.from('brand_claims').update({
      status: 'approved',
      verified_at: new Date().toISOString(),
    }).eq('id', id)

    // Send notification to brand rep (best-effort)
    await adminClient.from('notifications').insert({
      user_id: repUser.id,
      type: 'claim_approved',
      payload: {
        title: 'Brand claim approved',
        message: `Your claim for ${brandName} has been approved. You now have full access to your brand portal.`,
        brand_name: brandName,
      },
    })

    await sendSlackNotification(
      '✅ *Brand claim approved*',
      {
        'Brand': brandName,
        'Rep': `${claim.rep_name} (${claim.rep_email})`,
        'Approved at': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      },
    )

    return NextResponse.json({ success: true })
  }

  if (action === 'reject') {
    await adminClient.from('brand_claims').update({
      status: 'rejected',
      admin_notes: body.admin_notes,
    }).eq('id', id)

    await sendSlackNotification(
      '❌ *Brand claim rejected*',
      {
        'Brand': brandName,
        'Rep': `${claim.rep_name} (${claim.rep_email})`,
        'Rejected at': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      },
    )

    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
