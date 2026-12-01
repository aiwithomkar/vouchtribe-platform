import { createAdminClient } from '@/lib/supabase/admin'

export interface ApprovalRule {
  id: string
  type: string
  operator: string
  value: unknown
  enabled: boolean
}

export interface ApprovalSettings {
  auto_approve_enabled: boolean
  rule_logic: 'AND' | 'OR'
  rules: ApprovalRule[]
}

export const DEFAULT_APPROVAL_SETTINGS: ApprovalSettings = {
  auto_approve_enabled: false,
  rule_logic: 'AND',
  rules: [
    { id: 'r1', type: 'text_length', operator: 'greater_than', value: 100, enabled: true },
    { id: 'r2', type: 'ai_moderation', operator: 'equals', value: 'none', enabled: true },
    { id: 'r3', type: 'creator_review_count', operator: 'greater_than', value: 3, enabled: true },
    { id: 'r4', type: 'blocklist', operator: 'does_not_contain', value: 'spam,fake,test', enabled: true },
  ],
}

interface ReviewData {
  experience_summary: string
  collab_type: string
  rating_overall: number
  reviewer_niche: string[]
  reviewer_follower_band: string
}

interface EvalContext {
  review: ReviewData
  creatorApprovedCount: number
  aiFlags: { type: string }[]
}

function evaluateRule(rule: ApprovalRule, ctx: EvalContext): boolean {
  const { review, creatorApprovedCount, aiFlags } = ctx

  switch (rule.type) {
    case 'text_length': {
      const len = review.experience_summary.length
      const val = Number(rule.value)
      return rule.operator === 'greater_than' ? len > val : len < val
    }
    case 'ai_moderation':
      return rule.operator === 'equals' && String(rule.value) === 'none'
        ? aiFlags.length === 0
        : aiFlags.length > 0
    case 'creator_review_count': {
      const val = Number(rule.value)
      return rule.operator === 'greater_than' ? creatorApprovedCount > val : creatorApprovedCount < val
    }
    case 'blocklist': {
      const words = String(rule.value).split(',').map(w => w.trim().toLowerCase()).filter(Boolean)
      const text = review.experience_summary.toLowerCase()
      const contains = words.some(w => text.includes(w))
      return rule.operator === 'does_not_contain' ? !contains : contains
    }
    case 'follower_band':
      return rule.operator === 'is_one_of'
        ? String(rule.value).split(',').map(v => v.trim()).includes(review.reviewer_follower_band)
        : review.reviewer_follower_band === String(rule.value)
    case 'collab_type':
      return review.collab_type === String(rule.value)
    case 'overall_rating': {
      const val = Number(rule.value)
      return rule.operator === 'greater_than' ? review.rating_overall > val : review.rating_overall < val
    }
    case 'niche':
      return rule.operator === 'is_one_of'
        ? String(rule.value).split(',').map(v => v.trim()).some(v => review.reviewer_niche.includes(v))
        : review.reviewer_niche.includes(String(rule.value))
    default:
      return true
  }
}

export async function checkAutoApproval(
  reviewData: ReviewData,
  creatorId: string,
  aiFlags: { type: string }[]
): Promise<boolean> {
  const supabase = createAdminClient()

  // Load settings
  const { data: settingsRow } = await supabase
    .from('site_content')
    .select('value')
    .eq('key', 'review_approval_settings')
    .single()

  const settings: ApprovalSettings = settingsRow?.value
    ? { ...DEFAULT_APPROVAL_SETTINGS, ...(settingsRow.value as Partial<ApprovalSettings>) }
    : DEFAULT_APPROVAL_SETTINGS

  if (!settings.auto_approve_enabled) return false

  // Count creator's approved reviews
  const { count } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true })
    .eq('reviewer_id', creatorId)
    .eq('status', 'approved')

  const ctx: EvalContext = {
    review: reviewData,
    creatorApprovedCount: count ?? 0,
    aiFlags,
  }

  const enabledRules = settings.rules.filter(r => r.enabled)
  if (enabledRules.length === 0) return true

  if (settings.rule_logic === 'AND') {
    return enabledRules.every(rule => evaluateRule(rule, ctx))
  } else {
    return enabledRules.some(rule => evaluateRule(rule, ctx))
  }
}
