import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkRateLimit } from '@/lib/rate-limit'
import { NextResponse } from 'next/server'

/**
 * Brand profile view counter — fire-and-forget from the client.
 *
 * Hard guarantees:
 *   - NEVER errors to the caller. A tracking failure must never affect the
 *     brand page. Every path returns 200 { ok: true }; the whole body is
 *     wrapped in try/catch and errors are swallowed (logged only).
 *   - Does not inflate counts: skips the brand's own claimed rep and admins.
 *   - Light rate limit keyed by user id (logged in) or client IP (anon).
 *
 * The actual +1 is an atomic Postgres RPC (increment_brand_view) so concurrent
 * views don't race a read-modify-write.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Light rate limit. Anonymous viewers (the common case on a public brand
    // page) are keyed by client IP so one bucket isn't shared across everyone.
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    const { allowed } = checkRateLimit(user?.id ?? `ip:${ip}`)
    if (!allowed) return NextResponse.json({ ok: true }) // silently skip, no error

    const adminClient = createAdminClient()
    const { data: brand } = await adminClient
      .from('brands')
      .select('id, claimed_by')
      .eq('slug', slug)
      .single()

    if (!brand) return NextResponse.json({ ok: true }) // unknown slug → no-op

    // Don't inflate the count with the brand's own rep or admins.
    if (user) {
      if (brand.claimed_by === user.id) return NextResponse.json({ ok: true })
      const { data: profile } = await adminClient
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()
      if (profile?.role === 'admin') return NextResponse.json({ ok: true })
    }

    // Atomic increment.
    await adminClient.rpc('increment_brand_view', { brand_id: brand.id })

    return NextResponse.json({ ok: true })
  } catch (err) {
    // Swallow — view tracking must never break or surface to the user.
    console.error('[brand-view] tracking failed:', err)
    return NextResponse.json({ ok: true })
  }
}
