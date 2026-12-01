/**
 * Safe column lists for client-facing queries.
 * NEVER expose reviewer_id, evidence_urls, or claimed_by to the browser.
 */

export const SAFE_REVIEW_COLUMNS = [
  'id', 'created_at', 'updated_at', 'brand_id',
  'reviewer_follower_band', 'reviewer_niche',
  'collab_platform', 'collab_type', 'collab_month', 'collab_year',
  'deliverables', 'rate_band',
  'rating_pay_timeline', 'rating_creative_freedom',
  'rating_brief_clarity', 'rating_communication', 'rating_overall',
  'would_work_again', 'experience_summary',
  'contract_red_flags', 'is_under_dispute', 'is_removed',
  'brand_response', 'brand_responded_at', 'upvote_count', 'status', 'rejection_reason',
].join(', ')

// IMPORTANT: do not add `contact_email` or `claimed_by` here - those are brand-rep
// PII and migration 0010_anon_lockdown.sql revokes them from the anon role at the DB
// layer. Including them in this list would cause anon-key queries to silently return
// 0 rows on the public brand directory.
export const SAFE_BRAND_COLUMNS = [
  'id', 'created_at', 'name', 'slug', 'category', 'website', 'logo_url',
  'is_claimed', 'is_verified_responsive', 'is_red_flagged', 'red_flag_triggered_at',
  'is_directory_locked', 'is_improving', 'improvement_score',
  'avg_pay_timeline', 'avg_creative_freedom', 'avg_brief_clarity',
  'avg_communication', 'avg_overall',
  'total_reviews', 'would_work_again_pct',
  'description',
].join(', ')

export const SAFE_PROFILE_COLUMNS = [
  'id', 'created_at', 'instagram_handle', 'platform', 'niche',
  'follower_band', 'city', 'role', 'review_count',
  'is_founding_member', 'is_active',
].join(', ')
