export interface EmailTemplate {
  id: string
  key: string
  name: string
  description: string | null
  subject: string
  body_html: string
  available_variables: Array<{ name: string; description: string; example?: string }>
  is_enabled: boolean
  created_at: string
  updated_at: string
}

export type EmailTemplateKey =
  | 'application_received'
  | 'application_approved'
  | 'application_rejected'
  | 'access_unlocked'
  | 'dispute_notification'
  | 'dispute_resolved'
  | 'review_approved'
  | 'review_rejected'
  | 'red_flag_alert'
  | 'onboarding_day1'
  | 'onboarding_day3'
  | 'onboarding_day7'
