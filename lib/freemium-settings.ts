import { createClient } from '@/lib/supabase/server'

// ── Types ──

export interface BrandFreeFeatures {
  overall_score: boolean
  total_reviews_count: boolean
  would_work_again_pct: boolean
  recent_reviews_preview: number
  brand_response: boolean
  analytics: boolean
  detailed_scores: boolean
  review_search_filter: boolean
  export_data: boolean
  dispute_reviews: boolean
  improvement_badge: boolean
}

export interface CreatorFreeFeatures {
  browse_brands: boolean
  view_brand_detail: boolean
  view_reviews: boolean
  submit_reviews: boolean
  rate_benchmarks: boolean
  benchmark_pdf_export: boolean
  collab_discovery: boolean
  creator_directory: boolean
  saved_brands: boolean
  notifications: boolean
  red_flag_alerts: boolean
}

export interface FreemiumSettings {
  freemium_enabled: boolean
  brand_free_features: BrandFreeFeatures
  creator_free_features: CreatorFreeFeatures
  founding_members_bypass: boolean
  brand_upgrade_message: string
  brand_upgrade_cta: string
  brand_upgrade_url: string
  creator_upgrade_message: string
  creator_upgrade_cta: string
  creator_upgrade_url: string
}

// ── Defaults ──

export const DEFAULT_FREEMIUM_SETTINGS: FreemiumSettings = {
  freemium_enabled: false,

  brand_free_features: {
    overall_score: true,
    total_reviews_count: true,
    would_work_again_pct: true,
    recent_reviews_preview: 2,
    brand_response: false,
    analytics: false,
    detailed_scores: false,
    review_search_filter: false,
    export_data: false,
    dispute_reviews: false,
    improvement_badge: true,
  },

  creator_free_features: {
    browse_brands: true,
    view_brand_detail: true,
    view_reviews: true,
    submit_reviews: true,
    rate_benchmarks: false,
    benchmark_pdf_export: false,
    collab_discovery: false,
    creator_directory: false,
    saved_brands: true,
    notifications: true,
    red_flag_alerts: false,
  },

  founding_members_bypass: true,

  brand_upgrade_message: 'Upgrade to VouchTribe Brand Pro to unlock full review access, analytics, and dispute tools.',
  brand_upgrade_cta: 'Upgrade to Pro',
  brand_upgrade_url: '',

  creator_upgrade_message: 'Go Pro to unlock rate benchmarks, collab discovery, and creator directory.',
  creator_upgrade_cta: 'Go Pro',
  creator_upgrade_url: '',
}

// ── Loader (server-side only) ──

export async function loadFreemiumSettings(): Promise<FreemiumSettings> {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('site_content')
      .select('value')
      .eq('key', 'freemium_settings')
      .single()

    if (data?.value && typeof data.value === 'object') {
      const saved = data.value as Partial<FreemiumSettings>
      return {
        ...DEFAULT_FREEMIUM_SETTINGS,
        ...saved,
        brand_free_features: { ...DEFAULT_FREEMIUM_SETTINGS.brand_free_features, ...(saved.brand_free_features ?? {}) },
        creator_free_features: { ...DEFAULT_FREEMIUM_SETTINGS.creator_free_features, ...(saved.creator_free_features ?? {}) },
      }
    }
  } catch { /* fall through */ }
  return { ...DEFAULT_FREEMIUM_SETTINGS }
}

// ── Access check helpers ──

export function canCreatorAccess(
  feature: keyof CreatorFreeFeatures,
  settings: FreemiumSettings,
  isFoundingMember: boolean
): boolean {
  if (!settings.freemium_enabled) return true
  if (settings.founding_members_bypass && isFoundingMember) return true
  return settings.creator_free_features[feature] === true
}

export function canBrandAccess(
  feature: keyof BrandFreeFeatures,
  settings: FreemiumSettings
): boolean {
  if (!settings.freemium_enabled) return true
  return settings.brand_free_features[feature] === true
}

export function getBrandReviewPreviewCount(settings: FreemiumSettings): number {
  if (!settings.freemium_enabled) return 999
  return settings.brand_free_features.recent_reviews_preview
}
