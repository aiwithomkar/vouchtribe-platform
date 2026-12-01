import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { logAuditAction } from '@/lib/audit'

export async function POST(request: Request) {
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

  const { keep_brand_id, merge_brand_id } = await request.json()

  if (!keep_brand_id || !merge_brand_id || keep_brand_id === merge_brand_id) {
    return NextResponse.json({ error: 'Two different brand IDs are required' }, { status: 400 })
  }

  const adminClient = createAdminClient()

  // Move all reviews from merge brand to keep brand
  const { error: reviewError } = await adminClient
    .from('reviews')
    .update({ brand_id: keep_brand_id })
    .eq('brand_id', merge_brand_id)

  if (reviewError) return NextResponse.json({ error: `Failed to move reviews: ${reviewError.message}` }, { status: 500 })

  // Move disputes
  await adminClient
    .from('disputes')
    .update({ brand_id: keep_brand_id })
    .eq('brand_id', merge_brand_id)

  // Move brand claims
  await adminClient
    .from('brand_claims')
    .update({ brand_id: keep_brand_id })
    .eq('brand_id', merge_brand_id)

  // Delete the duplicate brand
  const { error: deleteError } = await adminClient
    .from('brands')
    .delete()
    .eq('id', merge_brand_id)

  if (deleteError) return NextResponse.json({ error: `Failed to delete duplicate: ${deleteError.message}` }, { status: 500 })

  // Recalculate scores on the kept brand by touching a review (triggers fire)
  const { data: anyReview } = await adminClient
    .from('reviews')
    .select('id, brand_id')
    .eq('brand_id', keep_brand_id)
    .limit(1)
    .single()

  if (anyReview) {
    await adminClient
      .from('reviews')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', anyReview.id)
  }

  // Recalculate red flag status on the surviving brand
  await adminClient.rpc('check_red_flag', { brand_uuid: keep_brand_id })

  await logAuditAction(user.id, 'brand_merge', 'brands', keep_brand_id, { merged_brand_id: merge_brand_id })

  return NextResponse.json({ success: true })
}
