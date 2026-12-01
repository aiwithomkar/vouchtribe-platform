import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
import { logAuditAction } from '@/lib/audit'
import { recountBrandAggregates } from '@/lib/recount-brand'

export async function PATCH(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { report_id, action } = await request.json()
  const adminClient = createAdminClient()

  if (action === 'dismiss') {
    await adminClient.from('review_reports').update({ status: 'dismissed' }).eq('id', report_id)
    await logAuditAction(user.id, 'report_dismissed', 'review_reports', report_id)
    return NextResponse.json({ success: true })
  }

  if (action === 'remove') {
    // Get the report to find the review
    const { data: report } = await adminClient
      .from('review_reports')
      .select('review_id')
      .eq('id', report_id)
      .single()

    if (!report) return NextResponse.json({ error: 'Report not found' }, { status: 404 })

    // Soft-delete the review
    const { data: review } = await adminClient
      .from('reviews')
      .select('brand_id')
      .eq('id', report.review_id)
      .single()

    await adminClient.from('reviews').update({ is_removed: true }).eq('id', report.review_id)
    await adminClient.from('review_reports').update({ status: 'reviewed' }).eq('id', report_id)

    // Recalculate brand scores (touches any review row / resets if none remain,
    // then refreshes is_red_flagged + is_improving).
    if (review) {
      await recountBrandAggregates(review.brand_id)
    }

    await logAuditAction(user.id, 'review_removed_via_report', 'review_reports', report_id, { review_id: report.review_id })
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
