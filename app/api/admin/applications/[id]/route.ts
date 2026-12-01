import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { sendApplicationRejected } from '@/lib/email/resend'
import { logAuditAction } from '@/lib/audit'
import { sendSlackNotification } from '@/lib/slack'
import { verifyApplication } from '@/lib/verify-application'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const { action, admin_notes } = body

  // Verify caller is admin
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'You need to be logged in for this.' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const adminClient = createAdminClient()

  if (action === 'dm_sent') {
    const { error } = await adminClient
      .from('applications')
      .update({ status: 'dm_sent', dm_sent_at: new Date().toISOString(), admin_notes })
      .eq('id', id)

    if (error) { console.error(error); return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 }) }
    await logAuditAction(user.id, 'application_dm_sent', 'applications', id)
    return NextResponse.json({ success: true })
  }

  if (action === 'verify') {
    const { data: app } = await adminClient
      .from('applications')
      .select('id, email, instagram_handle, platform, niche, follower_band, city')
      .eq('id', id)
      .single()

    if (!app) return NextResponse.json({ error: 'Application not found' }, { status: 404 })

    const result = await verifyApplication(app, {
      adminUserId: user.id,
      adminNotes: admin_notes,
      isAutoApproved: false,
    })

    if (!result.success) return NextResponse.json({ error: result.error }, { status: 500 })
    return NextResponse.json({ success: true })
  }

  if (action === 'reject') {
    const { error } = await adminClient
      .from('applications')
      .update({ status: 'rejected', admin_notes })
      .eq('id', id)

    if (error) { console.error(error); return NextResponse.json({ error: 'Something went wrong - try again?' }, { status: 500 }) }

    // Send rejection email
    const { data: rejApp } = await adminClient.from('applications').select('email, instagram_handle').eq('id', id).single()
    if (rejApp) await sendApplicationRejected(rejApp.email).catch(() => {})
    await logAuditAction(user.id, 'application_rejected', 'applications', id)

    // Notify the team in Slack
    if (rejApp) {
      await sendSlackNotification(
        '❌ *Application rejected*',
        {
          'Creator': `@${rejApp.instagram_handle}`,
          'Email': rejApp.email,
          'Rejected by': 'Admin',
          'Rejected at': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        },
      )
    }

    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
