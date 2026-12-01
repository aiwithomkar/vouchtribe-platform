import { createAdminClient } from '@/lib/supabase/admin'
import { loadPlatformSettings } from '@/lib/platform-settings'

/**
 * Recounts a user's approved reviews and updates their profile.
 * If the count drops below the full access threshold, downgrades to 'member'.
 * If the count meets/exceeds the threshold, upgrades to 'full_member'.
 * Call this after any review status change (delete, reject, dispute-remove, approve).
 */
export async function recountAndAdjustRole(userId: string) {
  const adminClient = createAdminClient()
  const settings = await loadPlatformSettings()

  // Count approved, non-removed reviews
  const { count } = await adminClient
    .from('reviews')
    .select('*', { count: 'exact', head: true })
    .eq('reviewer_id', userId)
    .eq('status', 'approved')
    .eq('is_removed', false)

  const approvedCount = count ?? 0

  // Get current role
  const { data: profile } = await adminClient
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single()

  if (!profile) return

  // Only adjust creator roles (not admin or brand_rep)
  if (profile.role !== 'member' && profile.role !== 'full_member') return

  const shouldBeFullMember = approvedCount >= settings.reviews_for_full_access
  const newRole = shouldBeFullMember ? 'full_member' : 'member'

  await adminClient
    .from('profiles')
    .update({ review_count: approvedCount, role: newRole })
    .eq('id', userId)
}
