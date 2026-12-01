// Browser-only analytics helper.
//
// Pushes events to GTM's `dataLayer`. GTM is loaded by app/layout.tsx - when
// NEXT_PUBLIC_GTM_ID is unset (e.g. local dev without env vars), the dataLayer
// won't exist on first call, so we initialise it ourselves to keep things safe.
//
// All exported helpers are SAFE to call from server-rendered React: they no-op
// when window is undefined. So callsites don't need to check before calling.

declare global {
  interface Window {
    dataLayer: Record<string, unknown>[]
  }
}

export function trackEvent(eventName: string, params?: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  if (!window.dataLayer) window.dataLayer = []
  window.dataLayer.push({
    event: eventName,
    ...params,
  })
}

// Centralised event vocabulary - keeps event names & param shapes consistent
// across the app. Add new events here rather than calling trackEvent ad-hoc.
export const analytics = {
  signupStarted: () => trackEvent('signup_started'),
  // Renamed from `signupCompleted` - this fires after a successful login
  // (password method only; magic-link auth completes on a redirect callback
  // and isn't reliably trackable client-side).
  loginCompleted: (userId: string) => trackEvent('login_completed', { user_id: userId }),
  applicationSubmitted: (niche: string, follower_band: string) =>
    trackEvent('application_submitted', { niche, follower_band }),
  reviewSubmitted: (brandName: string, rating: number) =>
    trackEvent('review_submitted', { brand_name: brandName, rating }),
  brandViewed: (brandName: string, slug: string) =>
    trackEvent('brand_viewed', { brand_name: brandName, brand_slug: slug }),
  brandSearched: (query: string) => trackEvent('brand_searched', { query }),
  brandClaimed: (brandName: string) => trackEvent('brand_claimed', { brand_name: brandName }),
  rateBenchmarkViewed: () => trackEvent('rate_benchmark_viewed'),
  foundingMemberJoined: () => trackEvent('founding_member_joined'),
  shareReviewClicked: (brandName: string) =>
    trackEvent('share_review_clicked', { brand_name: brandName }),
  upgradeGateShown: (feature: string) => trackEvent('upgrade_gate_shown', { feature }),

  // CTA click tracking. `buttonName` is the action ('join_creator', 'browse_brands',
  // 'claim_brand', etc.); `location` is where it sits ('hero', 'mid', 'final',
  // 'navbar', 'login_page'). Together they let GTM build conversion funnels.
  ctaClicked: (buttonName: string, location: string) =>
    trackEvent('cta_clicked', { button_name: buttonName, location }),

  // Filter / sort interactions on the brand directory.
  brandsFiltered: (filterType: string, filterValue: string | number | boolean) =>
    trackEvent('brands_filtered', { filter_type: filterType, filter_value: filterValue }),

  // Onboarding tour outcome. `stepReached` is the index of the last step the
  // user saw (0-based); `skipped` is true if they dismissed before completing.
  onboardingCompleted: (stepReached: number, skipped: boolean) =>
    trackEvent('onboarding_completed', { step_reached: stepReached, skipped }),
}
