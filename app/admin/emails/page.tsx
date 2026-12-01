import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import { EmailTemplatesClient } from './EmailTemplatesClient'
import type { EmailTemplate } from '@/types/email-templates'

export default async function AdminEmailsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') redirect('/dashboard')

  const adminClient = createAdminClient()
  const { data: templates } = await adminClient
    .from('email_templates')
    .select('*')
    .order('created_at')

  return (
    <EmailTemplatesClient
      templates={(templates as unknown as EmailTemplate[]) ?? []}
      adminEmail={user.email ?? ''}
    />
  )
}
