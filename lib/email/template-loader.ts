// lib/email/template-loader.ts
//
// Loads email templates from DB at send time.
// Falls back to code-defined defaults if DB row is missing or fetch fails.
// If template is disabled (is_enabled = false), returns null - caller skips send.

import { createAdminClient } from '@/lib/supabase/admin'
import type { EmailTemplateKey } from '@/types/email-templates'

export interface LoadedTemplate {
  subject: string
  body_html: string
}

export async function loadTemplate(
  key: EmailTemplateKey,
  fallback: LoadedTemplate
): Promise<LoadedTemplate | null> {
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('email_templates')
      .select('subject, body_html, is_enabled')
      .eq('key', key)
      .single()

    if (error || !data) {
      console.warn(`[EmailTemplates] DB miss for key "${key}" - using code fallback`)
      return fallback
    }

    if (!data.is_enabled) {
      console.log(`[EmailTemplates] Template "${key}" is disabled - skipping send`)
      return null
    }

    return {
      subject: data.subject,
      body_html: data.body_html,
    }
  } catch (err) {
    console.error(`[EmailTemplates] Error loading template "${key}":`, err)
    // Fail open - always send rather than silently dropping
    return fallback
  }
}

// Variable substitution - replaces {{variable_name}} in subject + body
// Works identically on both DB-loaded templates and code fallbacks.
export function substituteVariables(
  template: LoadedTemplate,
  variables: Record<string, string>
): LoadedTemplate {
  let subject = template.subject
  let body_html = template.body_html

  for (const [key, value] of Object.entries(variables)) {
    const pattern = new RegExp(`\\{\\{${key}\\}\\}`, 'g')
    subject = subject.replace(pattern, value)
    body_html = body_html.replace(pattern, value)
  }

  return { subject, body_html }
}
