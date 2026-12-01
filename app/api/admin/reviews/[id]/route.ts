import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { recountBrandAggregates } from '@/lib/recount-brand'
import { recountAndAdjustRole } from '@/lib/recount-reviews'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await request.json()
  const allowedFields = ['status', 'is_removed', 'rejection_reason']
  const patch = Object.fromEntries(
    Object.entries(body).filter(([k]) => allowedFields.includes(k))
  )

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: 'No valid fields' }, { status: 400 })
  }

  const adminClient = createAdminClient()

  // Capture brand + author before the change so we can refresh the brand's
  // aggregates (esp. is_red_flagged, which the trigger does not maintain) and
  // the author's role afterward.
  const { data: review } = await adminClient
    .from('reviews')
    .select('brand_id, reviewer_id')
    .eq('id', id)
    .maybeSingle()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await adminClient.from('reviews').update(patch as any).eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  if (review) {
    await recountBrandAggregates(review.brand_id)
    await recountAndAdjustRole(review.reviewer_id)
  }

  return NextResponse.json({ success: true })
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const adminClient = createAdminClient()

  // Capture brand + author BEFORE the hard delete — there is no AFTER DELETE
  // trigger on reviews, so update_brand_scores never fires and we must recompute
  // the brand aggregates and the author's role ourselves.
  const { data: review } = await adminClient
    .from('reviews')
    .select('brand_id, reviewer_id')
    .eq('id', id)
    .maybeSingle()

  const { error } = await adminClient.from('reviews').delete().eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  if (review) {
    await recountBrandAggregates(review.brand_id)
    await recountAndAdjustRole(review.reviewer_id)
  }

  return NextResponse.json({ success: true })
}
