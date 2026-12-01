import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Fetch a user's email from their profile/auth user ID.
 * Requires service role access.
 */
export async function getUserEmail(userId: string): Promise<string | null> {
  const supabase = createAdminClient()
  const { data: { user } } = await supabase.auth.admin.getUserById(userId)
  return user?.email ?? null
}
