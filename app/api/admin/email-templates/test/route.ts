import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { Resend } from 'resend'

const FROM_EMAIL = 'VouchTribe <noreply@vouchtribe.example.invalid>'

// Example values substituted into templates for test sends.
// Covers every {{placeholder}} used across all 9 templates.
const TEST_VARIABLES: Record<string, string> = {
  login_url: 'https://vouchtribe.example.invalid/auth/callback?token=test123',
  cta_text: 'Click here to log in and get started →',
  magic_link_expiry_note: '<p style="color:#666;font-size:13px;">This link expires in 1 hour. After that, go to <a href="https://vouchtribe.example.invalid/login">vouchtribe.example.invalid/login</a> and enter your email to get a new one.</p>',
  founding_member_line: '<p><strong>✨ You\'re one of the first 500 - Founding Member perks unlocked!</strong></p>',
  brand_name: 'Mamaearth',
  brand_slug: 'mamaearth',
  reason_line: ' Reason: The review contained information that could identify the reviewer.',
  dispute_body: '<p>Good news - your review stays live. Thanks for keeping it real.</p>',
  app_url: 'https://vouchtribe.example.invalid',
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { key, to } = await request.json()
  if (!key || !to) return NextResponse.json({ error: 'Missing key or to' }, { status: 400 })

  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: 'RESEND_API_KEY not configured' }, { status: 500 })
  }

  const adminClient = createAdminClient()
  const { data: template } = await adminClient
    .from('email_templates')
    .select('subject, body_html')
    .eq('key', key)
    .single()

  if (!template) return NextResponse.json({ error: 'Template not found' }, { status: 404 })

  // Substitute all variables with example values
  let subject = template.subject
  let body_html = template.body_html

  for (const [varName, testValue] of Object.entries(TEST_VARIABLES)) {
    const pattern = new RegExp(`\\{\\{${varName}\\}\\}`, 'g')
    subject = subject.replace(pattern, testValue)
    body_html = body_html.replace(pattern, testValue)
  }

  // Prepend test banner
  body_html = `
    <div style="background:#fef3c7;border:2px dashed #f59e0b;padding:12px 20px;text-align:center;font-family:sans-serif;font-size:13px;color:#92400e;margin-bottom:0;">
      🧪 <strong>TEST EMAIL</strong> - Preview of the <code>${key}</code> template. Variables replaced with example values.
    </div>
  ` + body_html

  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `[TEST] ${subject}`,
      html: body_html,
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[email-templates/test] Send failed:', err)
    return NextResponse.json({ error: 'Send failed' }, { status: 500 })
  }
}
