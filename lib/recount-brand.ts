import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Recomputes a brand's denormalized aggregate columns after one of its reviews is
 * removed / rejected / hard-deleted. The brand-side mirror of recountAndAdjustRole.
 *
 * Reuses the CANONICAL formula instead of reimplementing the averaging in JS:
 *  - avg_*, total_reviews and would_work_again_pct are owned by the Postgres
 *    update_brand_scores() trigger (fires AFTER INSERT OR UPDATE on reviews, scoped
 *    to `NOT is_removed AND status='approved'`). Touching any review row for the
 *    brand re-fires it. We touch ANY row — removed rows included — so the averages
 *    still recompute (and can reset to 0/null) when the brand's last *active*
 *    review was just removed.
 *  - If the brand has NO review rows at all (e.g. its only review was hard-deleted),
 *    there is nothing for the trigger to recompute from, so we reset the brand to
 *    the empty state directly (null avgs / 0 count). That is a trivial reset, not a
 *    re-derivation of the formula.
 *  - is_red_flagged (and is_improving) are NOT trigger-maintained; they are refreshed
 *    via the same check_red_flag / check_brand_improvement RPCs the approve path uses.
 *
 * Call after any review removal/rejection/hard-delete. Fire-and-forget (no return).
 */
export async function recountBrandAggregates(brandId: string) {
  const adminClient = createAdminClient()

  // Re-fire update_brand_scores() by touching ANY review row for this brand.
  // maybeSingle() avoids the 406 PostgREST returns when zero rows match.
  const { data: anyReview } = await adminClient
    .from('reviews')
    .select('id')
    .eq('brand_id', brandId)
    .limit(1)
    .maybeSingle()

  if (anyReview) {
    await adminClient
      .from('reviews')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', anyReview.id)
  } else {
    // No review rows exist at all — nothing for the trigger to recompute from,
    // so reset the brand's aggregates to the empty state.
    await adminClient
      .from('brands')
      .update({
        avg_pay_timeline: null,
        avg_creative_freedom: null,
        avg_brief_clarity: null,
        avg_communication: null,
        avg_overall: null,
        total_reviews: 0,
        would_work_again_pct: null,
      })
      .eq('id', brandId)
  }

  // Red-flag + improvement are maintained by explicit RPCs, not the trigger.
  await adminClient.rpc('check_red_flag', { brand_uuid: brandId })
  try {
    await adminClient.rpc('check_brand_improvement', { brand_uuid: brandId })
  } catch {
    /* check_brand_improvement may not exist in all environments */
  }
}
