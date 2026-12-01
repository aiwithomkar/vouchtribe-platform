import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProgressGate } from '@/components/ProgressGate'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('review_count, role')
    .eq('id', user.id)
    .single()

  if (profile?.role === 'full_member' || profile?.role === 'admin') {
    redirect('/dashboard')
  }

  return (
    <div className="w-full max-w-md">
      <ProgressGate reviewCount={profile?.review_count ?? 0} />
      <div className="mt-6 text-center">
        <Link href="/reviews/new">
          <Button>Write a Review</Button>
        </Link>
      </div>
    </div>
  )
}
