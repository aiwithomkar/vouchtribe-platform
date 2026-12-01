// Database types - hand-curated convenience types.
//
// The fully-generated Supabase Database<T> shape (used for compile-time-checked
// queries) lives in lib/database-generated.ts and is re-exported below.
//
// Use it like this in new code:
//   import { createClient } from '@supabase/supabase-js'
//   import type { Database } from '@/types/database'
//   const sb = createClient<Database>(url, key)
//   const { data } = await sb.from('reviews').select('id, rating_overall')
//   //  ^ data is now typed Array<{ id: string; rating_overall: number }>
//
// The convenience types below (Profile, Brand, Review, etc.) are still exported
// for code that prefers a simpler shape than Database['public']['Tables']['x']['Row'].
export type { Database, Json } from '@/lib/database-generated'

// Database types matching the Supabase schema

export type PlatformType = 'instagram' | 'youtube' | 'both'
export type FollowerBand = '5k_10k' | '10k_50k' | '50k_200k' | '200k_1m' | '1m_plus'
export type CollabType = 'paid' | 'gifted' | 'barter' | 'affiliate'
export type RateBand = 'none' | 'under_5k' | '5k_10k' | '10k_25k' | '25k_50k' | '50k_1l' | 'above_1l'
export type ApplicationStatus = 'pending' | 'dm_sent' | 'verified' | 'rejected'
export type UserRole = 'member' | 'full_member' | 'brand_rep' | 'admin'
export type DisputeStatus = 'open' | 'under_review' | 'resolved_keep' | 'resolved_remove'
export type WouldWorkAgain = 'yes' | 'no' | 'maybe'

export interface Application {
  id: string
  created_at: string
  full_name: string
  email: string
  instagram_handle: string
  platform: PlatformType
  niche: string[]
  follower_band: FollowerBand
  city: string
  why_join: string | null
  status: ApplicationStatus
  dm_sent_at: string | null
  verified_at: string | null
  admin_notes: string | null
  founding_member: boolean
}

export interface Profile {
  id: string
  created_at: string
  application_id: string | null
  instagram_handle: string
  platform: PlatformType
  niche: string[]
  follower_band: FollowerBand
  city: string
  role: UserRole
  review_count: number
  is_founding_member: boolean
  is_active: boolean
  is_dm_verified?: boolean
}

export interface Brand {
  id: string
  created_at: string
  name: string
  slug: string
  category: string | null
  website: string | null
  logo_url: string | null
  is_claimed: boolean
  claimed_by: string | null
  claimed_at: string | null
  is_verified_responsive: boolean
  is_red_flagged: boolean
  is_directory_locked: boolean
  red_flag_triggered_at: string | null
  avg_pay_timeline: number | null
  avg_creative_freedom: number | null
  avg_brief_clarity: number | null
  avg_communication: number | null
  avg_overall: number | null
  total_reviews: number
  would_work_again_pct: number | null
  view_count?: number
}

export interface Review {
  id: string
  created_at: string
  updated_at: string
  reviewer_id: string
  brand_id: string
  reviewer_follower_band: FollowerBand
  reviewer_niche: string[]
  collab_platform: PlatformType | null
  followers_at_collab: FollowerBand | null
  collab_source: string | null
  collab_type: CollabType
  collab_month: number
  collab_year: number
  deliverables: string[]
  rate_band: RateBand
  rating_pay_timeline: number
  rating_creative_freedom: number
  rating_brief_clarity: number
  rating_communication: number
  rating_overall: number
  would_work_again: WouldWorkAgain
  experience_summary: string
  contract_red_flags: string[]
  evidence_urls: string[]
  is_under_dispute: boolean
  is_removed: boolean
  brand_response: string | null
  brand_responded_at: string | null
  status: 'pending' | 'approved' | 'rejected'
  rejection_reason: string | null
}

export interface Dispute {
  id: string
  created_at: string
  review_id: string
  brand_id: string
  submitted_by: string | null
  reason: string
  status: DisputeStatus
  reviewer_response: string | null
  reviewer_evidence_urls: string[]
  admin_decision: string | null
  resolved_at: string | null
  resolved_by: string | null
}

export interface Notification {
  id: string
  created_at: string
  user_id: string
  type: string
  payload: Record<string, unknown> | null
  is_read: boolean
}

// Display labels for enums

export const FOLLOWER_BAND_LABELS: Record<FollowerBand, string> = {
  '5k_10k': '5K-10K',
  '10k_50k': '10K-50K',
  '50k_200k': '50K-200K',
  '200k_1m': '200K-1M',
  '1m_plus': '1M+',
}

export const RATE_BAND_LABELS: Record<RateBand, string> = {
  none: 'No payment',
  under_5k: 'Under \u20B95K',
  '5k_10k': '\u20B95K-10K',
  '10k_25k': '\u20B910K-25K',
  '25k_50k': '\u20B925K-50K',
  '50k_1l': '\u20B950K-1L',
  above_1l: 'Above \u20B91L',
}

export const COLLAB_TYPE_LABELS: Record<CollabType, string> = {
  paid: 'Paid',
  gifted: 'Gifted',
  barter: 'Barter',
  affiliate: 'Affiliate',
}

export const PLATFORM_LABELS: Record<PlatformType, string> = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  both: 'Both',
}

export const NICHE_OPTIONS = [
  'Beauty', 'Fashion', 'Food', 'Fitness', 'Tech',
  'Travel', 'Parenting', 'Finance', 'Gaming', 'Lifestyle', 'Other',
] as const

export const DELIVERABLE_OPTIONS = [
  'Instagram Reel', 'Instagram Story', 'Static Post',
  'YouTube Video', 'YouTube Short', 'Blog', 'Other',
] as const

export const CONTRACT_RED_FLAG_OPTIONS = [
  'Long exclusivity', 'IP ownership clause', 'No kill fee',
  'Late payment terms', 'Unprofessional behaviour', 'Other',
] as const

export const RATING_DIMENSIONS = [
  { key: 'rating_pay_timeline', label: 'Pay Timeline', description: 'Did they pay on time? How many days between invoice and payment?' },
  { key: 'rating_creative_freedom', label: 'Creative Freedom', description: 'Did they let you stay on-brand, or dictate every caption word?' },
  { key: 'rating_brief_clarity', label: 'Brief Clarity', description: 'Was the brief detailed or vague? Did expectations change mid-collab?' },
  { key: 'rating_communication', label: 'Communication', description: 'Were they responsive? Did they go quiet after briefing?' },
  { key: 'rating_overall', label: 'Overall Experience', description: 'Considering everything - would you recommend this brand to another creator?' },
] as const
