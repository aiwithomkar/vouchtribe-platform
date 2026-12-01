import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  // Skip auth in dev when Supabase is not configured
  const isPlaceholder = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder')

  if (!isPlaceholder) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // Brand reps should use the brand portal, not creator dashboard
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role === 'brand_rep') redirect('/brand-portal/dashboard')
  }

  return (
    <div className="creator-journal-shell">
      <main className="creator-journal-main mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">
        {children}
      </main>
    </div>
  )
}
