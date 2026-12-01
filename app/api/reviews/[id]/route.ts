import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { recountAndAdjustRole } from '@/lib/recount-reviews'
import { recountBrandAggregates } from '@/lib/recount-brand'
import { NextResponse } from 'next/server'

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  // Verify ownership
  const { data: review } = await supabase
    .from('reviews')
    .select('id, brand_id, reviewer_id')
    .eq('id', id)
    .single()

  if (!review || review.reviewer_id !== user.id) {
    return NextResponse.json({ error: 'Not found or not yours' }, { status: 404 })
  }

  // Soft delete
  const adminClient = createAdminClient()
  await adminClient.from('reviews').update({ is_removed: true }).eq('id', id)

  // Recalculate brand scores (touches any review row / resets if none remain,
  // then refreshes is_red_flagged + is_improving), then recount the user's
  // reviews (may downgrade role).
  await recountBrandAggregates(review.brand_id)
  await recountAndAdjustRole(user.id)

  return NextResponse.json({ success: true })
}
