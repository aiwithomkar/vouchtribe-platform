import { createClient } from '@/lib/supabase/server'
import {
  defaultLandingContent, defaultGuidelinesContent, defaultLegalContent,
  defaultSiteSettings, defaultAboutContent, defaultForBrandsContent, defaultFoundingContent,
  defaultHowItWorksContent,
  defaultApplyContent, defaultDashboardContent, defaultOnboardingChecklistContent,
  type LandingContent, type GuidelinesContent, type LegalContent,
  type SiteSettings, type AboutContent, type ForBrandsContent, type FoundingContent,
  type HowItWorksContent,
  type ApplyContent, type DashboardContent, type OnboardingChecklistContent,
} from '@/lib/content'

/**
 * Load content from site_content table, fall back to defaults.
 * Used by all public server components.
 */
async function loadContent<T>(key: string, defaults: T): Promise<T> {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('site_content')
      .select('value')
      .eq('key', key)
      .single()

    if (data?.value) {
      const dbValue = data.value as Record<string, unknown>
      const merged = { ...defaults } as Record<string, unknown>
      Object.entries(dbValue).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
          merged[k] = v
        }
      })
      return merged as T
    }
  } catch {
    // Table might not exist yet or no entry - use defaults
  }
  return defaults
}

export async function loadLandingContent(): Promise<LandingContent> {
  return loadContent('landing', defaultLandingContent)
}

export async function loadAboutContent(): Promise<AboutContent> {
  return loadContent('about', defaultAboutContent)
}

export async function loadForBrandsContent(): Promise<ForBrandsContent> {
  return loadContent('forBrands', defaultForBrandsContent)
}

export async function loadFoundingContent(): Promise<FoundingContent> {
  return loadContent('founding', defaultFoundingContent)
}

export async function loadGuidelinesContent(): Promise<GuidelinesContent> {
  return loadContent('guidelines', defaultGuidelinesContent)
}

export async function loadLegalContent(): Promise<LegalContent> {
  return loadContent('legal', defaultLegalContent)
}

export async function loadSiteSettings(): Promise<SiteSettings> {
  return loadContent('settings', defaultSiteSettings)
}

export async function loadHowItWorksContent(): Promise<HowItWorksContent> {
  return loadContent('how_it_works', defaultHowItWorksContent)
}

export async function loadApplyContent(): Promise<ApplyContent> {
  return loadContent('apply', defaultApplyContent)
}

export async function loadDashboardContent(): Promise<DashboardContent> {
  return loadContent('dashboard', defaultDashboardContent)
}

export async function loadOnboardingChecklistContent(): Promise<OnboardingChecklistContent> {
  return loadContent('onboarding_checklist', defaultOnboardingChecklistContent)
}
