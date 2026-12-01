import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
import { logAuditAction } from '@/lib/audit'

export async function PATCH(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { member_id, action } = await request.json()
  const adminClient = createAdminClient()

  if (action === 'suspend') {
    await adminClient.from('profiles').update({ is_active: false }).eq('id', member_id)
    await logAuditAction(user.id, 'member_suspended', 'profiles', member_id)
    return NextResponse.json({ success: true })
  }

  if (action === 'unsuspend') {
    await adminClient.from('profiles').update({ is_active: true }).eq('id', member_id)
    await logAuditAction(user.id, 'member_unsuspended', 'profiles', member_id)
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
