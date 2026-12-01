import { createClient } from '@/lib/supabase/server'

export const DEFAULT_PLATFORM_SETTINGS = {
  reviews_for_full_access: 3,
  founding_member_threshold: 500,
  review_edit_window_days: 30,
}

export type PlatformSettings = typeof DEFAULT_PLATFORM_SETTINGS

/**
 * Load platform settings from site_content table.
 * Falls back to DEFAULT_PLATFORM_SETTINGS if not found or on error.
 * Call from server components / API routes only.
 */
export async function loadPlatformSettings(): Promise<PlatformSettings> {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('site_content')
      .select('value')
      .eq('key', 'platform_settings')
      .single()

    if (data?.value && typeof data.value === 'object') {
      return { ...DEFAULT_PLATFORM_SETTINGS, ...(data.value as Partial<PlatformSettings>) }
    }
  } catch {
    // Fall back to defaults
  }
  return { ...DEFAULT_PLATFORM_SETTINGS }
}
