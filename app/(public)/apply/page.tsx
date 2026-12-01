import { loadApplyContent, loadSiteSettings } from '@/lib/content-loader'
import { ApplyForm } from './ApplyForm'

// Server wrapper: loads CMS content (key 'apply') + the support email
// (settings.support_email, single source of truth) and hands them to the
// client form. Renders from defaults when no DB row exists.
export default async function ApplyPage() {
  const [content, settings] = await Promise.all([
    loadApplyContent(),
    loadSiteSettings(),
  ])

  return <ApplyForm content={content} supportEmail={settings.support_email} />
}
