import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
import { logAuditAction } from '@/lib/audit'
import { sendDisputeNotification, sendDisputeResolved } from '@/lib/email/resend'
import { getUserEmail } from '@/lib/email/get-user-email'
import { recountAndAdjustRole } from '@/lib/recount-reviews'
import { recountBrandAggregates } from '@/lib/recount-brand'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { action } = await request.json()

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

  const { data: dispute } = await adminClient
    .from('disputes')
    .select('*, reviews(id, reviewer_id, brand_id, experience_summary)')
    .eq('id', id)
    .single()

  if (!dispute) return NextResponse.json({ error: 'Dispute not found' }, { status: 404 })

  if (action === 'start_review') {
    await adminClient.from('disputes').update({ status: 'under_review' }).eq('id', id)

    // Notify reviewer that their review is under dispute
    await adminClient.from('notifications').insert({
      user_id: dispute.reviews.reviewer_id,
      type: 'dispute_opened',
      payload: { message: 'A brand has disputed one of your reviews. Your identity remains anonymous.', review_id: dispute.reviews.id },
    })

    // Email reviewer
    const startEmail = await getUserEmail(dispute.reviews.reviewer_id)
    if (startEmail) await sendDisputeNotification(startEmail).catch(() => {})

    await logAuditAction(user.id, 'dispute_started', 'disputes', id)
    return NextResponse.json({ success: true })
  }

  if (action === 'resolve_keep') {
    await adminClient.from('disputes').update({
      status: 'resolved_keep',
      resolved_at: new Date().toISOString(),
      resolved_by: user.id,
      admin_decision: 'Review kept - no guideline violation found.',
    }).eq('id', id)

    await adminClient.from('reviews').update({ is_under_dispute: false }).eq('id', dispute.review_id)

    // Notify reviewer
    await adminClient.from('notifications').insert({
      user_id: dispute.reviews.reviewer_id,
      type: 'dispute_resolved',
      payload: { message: 'The dispute on your review has been resolved - your review stays live.', review_id: dispute.reviews.id },
    })

    const keepEmail = await getUserEmail(dispute.reviews.reviewer_id)
    if (keepEmail) await sendDisputeResolved(keepEmail, 'kept').catch(() => {})

    await logAuditAction(user.id, 'dispute_resolved', 'disputes', id, { decision: 'keep' })
    return NextResponse.json({ success: true })
  }

  if (action === 'resolve_remove') {
    await adminClient.from('disputes').update({
      status: 'resolved_remove',
      resolved_at: new Date().toISOString(),
      resolved_by: user.id,
      admin_decision: 'Review removed - guideline violation confirmed.',
    }).eq('id', id)

    // Soft-delete the review
    await adminClient.from('reviews').update({ is_removed: true, is_under_dispute: false }).eq('id', dispute.review_id)

    // Recalculate brand scores (touches any review row / resets if none remain,
    // then refreshes is_red_flagged + is_improving).
    await recountBrandAggregates(dispute.reviews.brand_id)

    // Notify reviewer
    await adminClient.from('notifications').insert({
      user_id: dispute.reviews.reviewer_id,
      type: 'dispute_resolved',
      payload: { message: 'A disputed review has been removed following our review.', review_id: dispute.reviews.id },
    })

    const removeEmail = await getUserEmail(dispute.reviews.reviewer_id)
    if (removeEmail) await sendDisputeResolved(removeEmail, 'removed', 'Guideline violation confirmed.').catch(() => {})

    // Recount reviews - may downgrade from full_member to member
    await recountAndAdjustRole(dispute.reviews.reviewer_id)

    await logAuditAction(user.id, 'dispute_resolved', 'disputes', id, { decision: 'remove', review_id: dispute.review_id })
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
