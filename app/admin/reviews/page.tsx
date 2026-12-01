import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AllReviewsClient } from './AllReviewsClient'

export default async function AdminAllReviewsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/dashboard')

  const adminClient = createAdminClient()
  const { data: reviews } = await adminClient
    .from('reviews')
    .select(`
      id, created_at, status, is_removed,
      rating_overall, rating_pay_timeline, rating_creative_freedom,
      rating_brief_clarity, rating_communication,
      would_work_again, experience_summary,
      collab_type, collab_platform, reviewer_follower_band, reviewer_niche,
      brand_response,
      rejection_reason,
      reviewer_id,
      brand:brands(id, name, slug, category)
    `)
    .order('created_at', { ascending: false })
    .limit(500)

  return <AllReviewsClient reviews={(reviews as unknown as Parameters<typeof AllReviewsClient>[0]['reviews']) ?? []} />
}
