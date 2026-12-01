import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

/**
 * Auth callback - exchanges the code from magic link / OAuth
 * for a session, checks role, and redirects accordingly.
 *
 * Honors `?next=` for non-privileged users (creators, brand reps without
 * approved claims) so deep-linked magic links land on the originally-
 * requested page. Admins/brand reps always go to their portal regardless
 * of `next` to avoid leaking the URL to a creator dashboard etc.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      console.error('[auth callback] exchangeCodeForSession failed:', error.message)
      return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
    }

    // Password-reset carve-out: always honor next=/auth/reset-password for
    // all roles. A user who just clicked a reset link must land on the reset
    // form regardless of their role — sending an admin to /admin/applications
    // would silently discard their active reset session.
    const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard'
    if (safeNext === '/auth/reset-password') {
      return NextResponse.redirect(`${origin}/auth/reset-password`)
    }

    // Check user role for role-based redirect
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role === 'admin') {
        return NextResponse.redirect(`${origin}/admin/applications`)
      }
      if (profile?.role === 'brand_rep') {
        return NextResponse.redirect(`${origin}/brand-portal/dashboard`)
      }
    }

    // Creators (and any other roles): honor `next` if it's a safe relative path.
    return NextResponse.redirect(`${origin}${safeNext}`)
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_no_code`)
}
