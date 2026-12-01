import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function FullMemberLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'full_member' && profile?.role !== 'admin') {
    redirect('/dashboard')
  }

  return (
    <div className="creator-journal-shell">
      <main className="creator-journal-main mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">{children}</main>
    </div>
  )
}
