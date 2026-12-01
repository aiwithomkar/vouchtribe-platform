import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { recountBrandAggregates } from '@/lib/recount-brand'
import { NextResponse } from 'next/server'

// DELETE: Delete the authenticated user's account (DPDPA compliance)
export async function DELETE() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })
  }

  const adminClient = createAdminClient()

  // 1. Clean up related data (foreign key order)
  // NOTE: review_upvotes uses member_id (not user_id) - caught by typed Database client.
  await adminClient.from('review_upvotes').delete().eq('member_id', user.id)
  await adminClient.from('saved_brands').delete().eq('member_id', user.id)
  await adminClient.from('notifications').delete().eq('user_id', user.id)

  // 2. Mark all reviews as removed (they stay anonymized per DPDPA), then refresh
  //    each affected brand. The per-row trigger recomputes the numeric averages on
  //    the is_removed UPDATE, but is_red_flagged is NOT trigger-maintained, so we
  //    re-evaluate it once per distinct brand the user reviewed.
  const { data: userReviews } = await adminClient
    .from('reviews')
    .select('brand_id')
    .eq('reviewer_id', user.id)

  await adminClient.from('reviews').update({ is_removed: true }).eq('reviewer_id', user.id)

  const affectedBrandIds = [...new Set((userReviews ?? []).map((r) => r.brand_id))]
  for (const brandId of affectedBrandIds) {
    await recountBrandAggregates(brandId)
  }

  // 3. Deactivate profile (don't delete - reviews reference it)
  await adminClient.from('profiles').update({
    is_active: false,
    instagram_handle: `deleted_${user.id.slice(0, 8)}`,
    niche: [],
    city: 'Deleted',
    review_count: 0,
  }).eq('id', user.id)

  // 4. Delete the auth user
  const { error } = await adminClient.auth.admin.deleteUser(user.id)

  if (error) {
    return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
