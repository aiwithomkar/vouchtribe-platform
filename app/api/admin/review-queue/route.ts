import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
import { logAuditAction } from '@/lib/audit'
import { sendReviewApproved, sendReviewRejected } from '@/lib/email/resend'
import { getUserEmail } from '@/lib/email/get-user-email'
import { recountAndAdjustRole } from '@/lib/recount-reviews'
import { recountBrandAggregates } from '@/lib/recount-brand'

export async function PATCH(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { review_ids, action, reason } = await request.json()
  const adminClient = createAdminClient()

  if (action === 'approve') {
    for (const reviewId of (Array.isArray(review_ids) ? review_ids : [review_ids])) {
      await adminClient.from('reviews').update({ status: 'approved' }).eq('id', reviewId)

      // Get review + brand name for notifications and score recalc
      const { data: review } = await adminClient
        .from('reviews')
        .select('reviewer_id, brand_id')
        .eq('id', reviewId)
        .single()

      if (review) {
        await adminClient.from('reviews').update({ updated_at: new Date().toISOString() }).eq('id', reviewId)
        await adminClient.rpc('check_red_flag', { brand_uuid: review.brand_id })
        try { await adminClient.rpc('check_brand_improvement', { brand_uuid: review.brand_id }) } catch {}

        const { data: brand } = await adminClient.from('brands').select('name').eq('id', review.brand_id).single()
        const brandName = brand?.name ?? 'a brand'

        await adminClient.from('notifications').insert({
          user_id: review.reviewer_id,
          type: 'review_approved',
          payload: { message: `Your review for ${brandName} has been approved and is now live.`, review_id: reviewId },
        })

        // Email
        const email = await getUserEmail(review.reviewer_id)
        if (email) await sendReviewApproved(email, brandName).catch(() => {})

        // Recount reviews - may upgrade to full_member
        await recountAndAdjustRole(review.reviewer_id)
      }

      await logAuditAction(user.id, 'review_approved', 'reviews', reviewId)
    }
    return NextResponse.json({ success: true })
  }

  if (action === 'reject') {
    for (const reviewId of (Array.isArray(review_ids) ? review_ids : [review_ids])) {
      await adminClient.from('reviews').update({
        status: 'rejected',
        rejection_reason: reason || 'Review did not meet community guidelines.',
      }).eq('id', reviewId)

      const { data: review } = await adminClient
        .from('reviews')
        .select('reviewer_id, brand_id')
        .eq('id', reviewId)
        .single()

      if (review) {
        const { data: brand } = await adminClient.from('brands').select('name').eq('id', review.brand_id).single()
        const brandName = brand?.name ?? 'a brand'
        const rejectReason = reason || 'Did not meet community guidelines.'

        await adminClient.from('notifications').insert({
          user_id: review.reviewer_id,
          type: 'review_rejected',
          payload: { message: `Your review for ${brandName} was not approved. Reason: ${rejectReason}`, review_id: reviewId },
        })

        // Email
        const email = await getUserEmail(review.reviewer_id)
        if (email) await sendReviewRejected(email, brandName, rejectReason).catch(() => {})

        // Recount reviews - may downgrade from full_member to member
        await recountAndAdjustRole(review.reviewer_id)

        // Refresh brand aggregates (esp. is_red_flagged) for approve/reject symmetry.
        await recountBrandAggregates(review.brand_id)
      }

      await logAuditAction(user.id, 'review_rejected', 'reviews', reviewId, { reason })
    }
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
