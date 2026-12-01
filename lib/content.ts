/**
 * Site content defaults - serves as the CMS data layer.
 * Currently hardcoded; will be replaced by Supabase reads when connected.
 * Admin panel edits will write to Supabase's `site_content` table.
 */

export interface SiteSettings {
  site_name: string
  site_description: string
  logo_url: string | null
  support_email: string
  grievance_officer_name: string
  grievance_officer_email: string
  /** DMCA takedowns, court orders, brand defamation/trademark claims.
      Split from grievance_officer_email so legal correspondence doesn't
      mingle with day-to-day user complaints (different SLAs). */
  legal_email: string
}

export interface LandingContent {
  hero_badge: string
  hero_title_line1: string
  hero_title_line2: string
  hero_subtitle: string
  hero_image_url: string | null
  how_it_works: { step: string; title: string; description: string }[]
  trust_signals: { value: string; label: string }[]
  cta_title: string
  cta_subtitle: string
}

export interface GuidelinesContent {
  intro: string
  good_review_items: { title: string; description: string }[]
  not_allowed_items: string[]
  anonymity_text: string
  anonymity_detail: string
  dispute_text: string
}

export interface LegalContent {
  terms_content: string
  privacy_content: string
}

export interface GrievanceContent {
  officer_name: string
  officer_email: string
  response_time: string
}

// Default content - editable via admin CMS

export const defaultSiteSettings: SiteSettings = {
  site_name: 'VouchTribe',
  site_description: 'India\'s first platform where verified creators like us anonymously review brand collabs. Finally know what you\'re getting into before you say yes.',
  logo_url: null,
  support_email: 'hello@vouchtribe.example.invalid',
  grievance_officer_name: 'Demo Coordinator',
  grievance_officer_email: 'grievance@vouchtribe.example.invalid',
  legal_email: 'legal@vouchtribe.example.invalid',
}

export const defaultLandingContent: LandingContent = {
  hero_badge: "India's first creator-protection platform",
  hero_image_url: null,
  hero_title_line1: 'Know the Brand',
  hero_title_line2: '',
  hero_subtitle: 'Honest, anonymous reviews of brand collab experiences - by verified Indian creators. Check pay timelines, creative freedom, and red flags before your next collaboration.',
  how_it_works: [
    { step: '1', title: 'Apply & Get Verified', description: 'Drop your Instagram handle. We\'ll DM you from our official account - quick and simple.' },
    { step: '2', title: 'Review 3 Brands', description: 'Share your real collab experiences. Everything stays 100% anonymous.' },
    { step: '3', title: 'Unlock Full Access', description: 'Browse all reviews, rate benchmarks, red flags, and see brands active in your niche.' },
  ],
  trust_signals: [
    { value: '100%', label: 'Anonymous Reviews' },
    { value: 'DM Verified', label: 'Every creator is verified via Instagram DM' },
    { value: 'Free', label: 'Submit reviews, get full access - always free' },
  ],
  cta_title: 'Stop guessing. Start knowing.',
  cta_subtitle: 'Join the community of creators who are tired of bad collabs.',
}

export const defaultGuidelinesContent: GuidelinesContent = {
  intro: 'These guidelines keep our space honest and actually useful for all of us. Every review you write helps the next creator dodge a headache.',
  good_review_items: [
    { title: 'Be specific', description: 'Say what actually happened - "payment was 15 days late" is way more helpful than "bad experience".' },
    { title: 'Rate honestly', description: 'Base your stars on what you really experienced.' },
    { title: 'Focus on the brand', description: 'Talk about their process and communication, not naming any person.' },
    { title: 'Include context', description: 'Mention collab type, deliverables, and when it happened.' },
    { title: 'Flag contract stuff', description: 'Saw weird clauses? Tag them so we can all negotiate better.' },
  ],
  not_allowed_items: [
    'Reviews for brands you never actually worked with',
    'Naming or attacking any individual',
    'Sharing exact payment amounts (use rate bands)',
    'Fake reviews or writing for someone else',
    'Promoting other platforms in your review',
  ],
  anonymity_text: 'Every review is fully anonymous. Brands will never know it was you.',
  anonymity_detail: 'You only show up as "Verified Creator \u00B7 10K-50K \u00B7 Beauty". Your real details stay private with us.',
  dispute_text: 'Brands can dispute reviews they believe are inaccurate or misleading.',
}

export const defaultLegalContent: LegalContent = {
  terms_content: 'Terms of Service will be drafted by a lawyer before public launch.\n\nKey areas to be covered:\n- User responsibilities and conduct\n- Review submission and accuracy obligations\n- Anonymity commitments and limitations\n- Dispute resolution process\n- Intellectual property rights\n- Limitation of liability\n- Account termination conditions',
  privacy_content: 'Privacy Policy will be drafted by a lawyer before public launch.\n\nKey areas to be covered:\n- What data we collect and why\n- How reviewer anonymity is maintained\n- Data retention and deletion policies\n- Third-party data sharing (or lack thereof)\n- Cookie usage and tracking\n- Data security measures\n- User rights under applicable Indian law',
}

export interface AboutContent {
  origin_story: string
  mission: string
  team_description: string
}

export interface ForBrandsContent {
  headline: string
  intro: string
  benefits: { title: string; description: string }[]
  improvement_section: {
    title: string
    intro: string
    explanation: string
    bullets: string[]
    outro: string
    closing: string
  }
  use_cases: { who: string; what: string }[]
  faq: { question: string; answer: string }[]
  cta_text: string
}

export interface FoundingContent {
  title: string
  description: string
  perks: { title: string; description: string }[]
}

export const defaultAboutContent: AboutContent = {
  origin_story: 'I used to create full-time. Loved making content. Hated the uncertainty.\n\nOne brand took four months to pay me. Another completely changed the brief after I\'d already shot everything. I once did a "paid" collab that turned out to be products worth just \u20B9800.\n\nEvery time I wished someone had warned me. So a few of us creators who\'ve been through the same built VouchTribe.\n\nReal reviews. Real experiences. All anonymous. We made this because we needed it \u2014 and we know you do too.',
  mission: 'Real info from creators, for creators. That\'s it.',
  team_description: 'Just a small group of creators and builders who\'ve lived these problems. No fancy suits. Made by real creators.',
}

export const defaultForBrandsContent: ForBrandsContent = {
  headline: 'For brands & marketing teams',
  intro: 'Creators are already reviewing your brand here. Want to know what they\'re really saying?',
  benefits: [
    { title: 'See your blind spots', description: 'Learn what creators actually think about your payments, briefs, and communication.' },
    { title: 'Fix what\'s broken', description: 'Spot real issues fast and improve before more creators say no.' },
    { title: 'Attract better creators', description: 'Good scores mean more creators will want to work with you.' },
    { title: 'Benchmark competitors', description: 'See how you compare to other brands in your space.' },
    { title: 'Reply publicly', description: 'Claim your profile and respond to reviews \u2014 creators notice when brands listen.' },
    { title: 'Earn trust badges', description: 'Get the "Verified & Responsive" badge when you engage honestly.' },
  ],
  improvement_section: {
    title: 'Fix it, prove it, get highlighted.',
    intro: 'We know not every brand gets it right the first time. Maybe payments were slow. Maybe briefs were unclear. That\'s okay - what matters is what you do next.',
    explanation: 'If you fix the issues creators flagged and it shows up in newer reviews - better ratings, positive feedback, creators saying things have improved - we\'ll highlight that on your brand profile.',
    bullets: [
      'A visible "Improving" badge on your brand card when your recent scores trend upward',
      'A "Brand responded and improved" tag on your profile when you\'ve addressed past feedback',
      'Priority placement in creator search results for brands that demonstrate real change',
      'Featured in our "Brands doing it right" section that creators see on their dashboard',
    ],
    outro: 'This isn\'t something you can buy. It\'s earned through real creator experiences. Fix the process, and the reviews will reflect it.',
    closing: 'The best brands on this platform won\'t be the ones who never got a bad review - they\'ll be the ones who listened and got better.',
  },
  use_cases: [
    { who: 'Brand marketing teams', what: 'Track real sentiment and fix problems early.' },
    { who: 'Influencer marketing agencies', what: 'Show clients their scores and improve workflows.' },
    { who: 'D2C founders', what: 'Understand why good creators aren\'t replying to your DMs.' },
    { who: 'HR / People Ops', what: 'See how your team is rated when working with creators.' },
    { who: 'PR teams', what: 'Catch reputation issues before they blow up.' },
  ],
  faq: [
    { question: 'Can we remove bad reviews?', answer: 'No. Only reviews that break our guidelines get removed.' },
    { question: 'Can we find out who reviewed us?', answer: 'Never. Reviewer identity stays hidden even during disputes.' },
    { question: 'How are scores calculated?', answer: 'Straight average of ratings from verified creators. No paid boosts, no tricks.' },
    { question: 'What if we think a review is fake?', answer: 'Dispute it. We\'ll ask the creator for evidence (anonymously) and decide in 7 days.' },
  ],
  cta_text: 'Ready to see what creators really think?',
}

export const defaultFoundingContent: FoundingContent = {
  title: 'Be one of the first 500',
  description: 'We\'re starting small so the platform fills up with real reviews first.',
  perks: [
    { title: 'Founding Member badge', description: 'Stays on your profile forever' },
    { title: 'Lifetime premium access', description: 'Free forever' },
    { title: 'Early access to features', description: 'You get everything first' },
    { title: 'Your voice shapes it', description: 'Your reviews help build the platform' },
  ],
}

export interface HowItWorksContent {
  page_title: string
  page_subtitle: string
  qa: { q: string; a: string }[]
  cta_title: string
  cta_subtitle: string
}

export const defaultHowItWorksContent: HowItWorksContent = {
  page_title: 'How VouchTribe works',
  page_subtitle: "India's verified creator-protection platform for anonymous brand-collab reviews.",
  qa: [
    {
      q: 'What is VouchTribe?',
      a: "VouchTribe is India's first anonymous brand-reputation platform built specifically for creators. It gives verified Indian creators a way to share and access honest reviews of brand collaborations — covering payment reliability, creative freedom, brief quality, communication, and contract red flags — before deciding whether to work with a brand.",
    },
    {
      q: 'Who is VouchTribe for?',
      a: 'VouchTribe is for verified Indian creators — Instagram and YouTube content creators with an established audience who collaborate with brands. Membership is invite-only and requires an application. The platform is also useful for brands who want to understand how their collaboration practices are perceived and improve their creator relationships.',
    },
    {
      q: 'How do creators join?',
      a: 'Creators apply through the VouchTribe application form at vouchtribe.example.invalid/apply. Applications are reviewed manually — every member is a real, verified Indian creator. Once approved, creators receive a magic link to access the platform without a password. There are no fees; membership is free for creators.',
    },
    {
      q: 'What do reviews cover?',
      a: 'Each review scores a brand across five dimensions: pay timelines (did they pay on time and how long between invoice and payment), creative freedom (did the creator stay on-brand or was every detail dictated), brief clarity (was the brief detailed or vague, did expectations shift mid-campaign), communication (were they responsive and professional throughout), and overall experience (would the creator recommend working with this brand). Reviews also capture collaboration type, collab platform, rate band, and any contract red flags such as long exclusivity periods, IP ownership clauses, or late payment terms.',
    },
    {
      q: 'How is creator anonymity protected?',
      a: 'All reviews on VouchTribe are anonymous by default. No brand can see which creator submitted a specific review. Creators submit reviews under their VouchTribe account but their identity is never exposed to the brands they review. This protects creators from retaliation and ensures reviews reflect honest experiences rather than managed relationships.',
    },
    {
      q: 'Can brands respond to reviews?',
      a: 'Yes. Brands that claim their profile on VouchTribe can submit a response to reviews visible on their brand page. Brand responses are clearly labelled and shown alongside community reviews. This gives brands a fair opportunity to provide context, while the community review remains intact and unchanged.',
    },
    {
      q: 'What is a community red flag?',
      a: 'A red flag is applied to a brand when multiple verified creators independently report serious concerns — non-payment, contract violations, aggressive intellectual property claims, or sustained unprofessional conduct. A red flag is not based on a single complaint; it reflects a documented pattern across independent reviews. Brands can lose their red flag if new creator reviews and behaviour show a genuine improvement.',
    },
    {
      q: 'Why does this matter specifically for Indian creators?',
      a: "The Indian creator economy has grown rapidly but lacks the contractual infrastructure and industry standards that protect creators in more mature markets. Payment delays, scope creep, surprise exclusivity clauses, and IP grabs are common. Most creators going into a new brand relationship have no reliable way to check the brand's track record — they rely on word of mouth or take the risk blind. VouchTribe gives the community a structured, anonymous, and verified way to share what they know, so every creator can make a more informed decision.",
    },
    {
      q: 'Who can see full ratings and reviews?',
      a: 'Full ratings, score breakdowns, and review text are visible to verified VouchTribe members. This keeps the data high-quality and the community protected from misuse by brands or third parties. Logged-out visitors can browse the brand directory and see which brands exist in the ecosystem, but the actual review data is member-gated.',
    },
  ],
  cta_title: 'Ready to join?',
  cta_subtitle: 'Apply as a verified Indian creator and get access to the full brand reputation database.',
}

// ── Apply page (key: 'apply') ──
// Pure-static strings only. The support email is NOT here — it reads from
// settings.support_email (single source of truth). Platform option LABELS are
// editable; their values stay enum-bound in code. Follower-band conditional
// labels and all interpolated/transient text stay in code.
export interface ApplyContent {
  page_title: string
  page_subtitle: string
  full_name_label: string
  full_name_placeholder: string
  email_label: string
  email_placeholder: string
  platform_label: string
  platform_placeholder: string
  platform_option_instagram: string
  platform_option_youtube: string
  platform_option_both: string
  instagram_handle_label: string
  instagram_handle_placeholder: string
  instagram_verification_note: string
  youtube_channel_label: string
  youtube_channel_placeholder: string
  follower_band_placeholder: string
  why_join_label: string
  why_join_placeholder: string
  submit_button: string
  confirmation_heading: string
  confirmation_next_heading: string
  confirmation_step1: string
  confirmation_step2: string
  confirmation_step3: string
}

export const defaultApplyContent: ApplyContent = {
  page_title: 'Apply to Join',
  page_subtitle: 'Open to Indian creators with 5K+ followers. We verify every application via DM.',
  full_name_label: 'Full Name',
  full_name_placeholder: 'Your full name (private, admin only)',
  email_label: 'Email Address',
  email_placeholder: 'you@example.com',
  platform_label: 'Primary Platform',
  platform_placeholder: 'Select platform',
  platform_option_instagram: 'Instagram',
  platform_option_youtube: 'YouTube',
  platform_option_both: 'Both',
  instagram_handle_label: 'Instagram Handle',
  instagram_handle_placeholder: '@yourhandle',
  instagram_verification_note: 'We use your Instagram handle only for identity verification - we DM you once to confirm you’re real. We never post from your account or share your handle with brands.',
  youtube_channel_label: 'YouTube Channel',
  youtube_channel_placeholder: 'Your channel name',
  follower_band_placeholder: 'Select range',
  why_join_label: 'Why do you want to join? (optional)',
  why_join_placeholder: 'Tell us briefly...',
  submit_button: 'Submit Application',
  confirmation_heading: 'Application received',
  confirmation_next_heading: 'What happens next:',
  confirmation_step1: 'We review your application (usually within 24 hours)',
  confirmation_step2: 'If approved, we’ll DM you from @demo_creator to verify',
  confirmation_step3: 'Then you’ll get an email link to access your account - no password needed',
}

// ── Creator dashboard (key: 'dashboard') ──
// Pure-static + static-conditional copy only. The '@{handle}' welcome,
// '{count} submitted', and all 'write N more to unlock' arithmetic stay in code.
export interface DashboardContent {
  write_review_title: string
  write_review_subtitle: string
  browse_brands_title: string
  browse_brands_subtitle: string
  my_reviews_title: string
  active_collabs_title: string
  active_collabs_subtitle: string
  rate_benchmarks_title: string
  rate_benchmarks_subtitle: string
  saved_brands_title: string
  saved_brands_subtitle: string
  nav_notifications: string
  nav_creator_directory: string
  nav_settings: string
  empty_state: string
  celebration_title: string
  celebration_subtitle: string
  founding_member_badge: string
}

export const defaultDashboardContent: DashboardContent = {
  write_review_title: 'Write a Review',
  write_review_subtitle: 'Share your brand collab experience',
  browse_brands_title: 'Browse Brands',
  browse_brands_subtitle: 'Search, filter, and compare',
  my_reviews_title: 'My Reviews',
  active_collabs_title: 'Active Collabs',
  active_collabs_subtitle: 'Brands in your space',
  rate_benchmarks_title: 'Rate Benchmarks',
  rate_benchmarks_subtitle: 'What creators charge',
  saved_brands_title: 'Saved Brands',
  saved_brands_subtitle: 'Your bookmarks',
  nav_notifications: 'Notifications',
  nav_creator_directory: 'Creator Directory',
  nav_settings: 'Settings',
  empty_state: 'Nothing here yet - submit your first review to get started.',
  celebration_title: 'You’re in!',
  celebration_subtitle: 'Full access unlocked. Go explore.',
  founding_member_badge: 'Founding Member',
}

// ── Onboarding checklist (key: 'onboarding_checklist') ──
// Static step copy only. The reviews step title/description use a {count}
// token so the threshold stays dynamic; the (X/Y) progress is appended in code.
// All completion-state logic, counts, and conditional rendering stay in code.
export interface OnboardingChecklistContent {
  heading: string
  verify_title: string
  verify_description: string
  reviews_title: string
  reviews_description: string
  browse_title: string
  browse_description: string
}

export const defaultOnboardingChecklistContent: OnboardingChecklistContent = {
  heading: 'Get started',
  verify_title: 'Get verified',
  verify_description: 'We’ll DM you from @demo_creator to confirm your account.',
  reviews_title: 'Write your first {count} reviews',
  reviews_description: 'Submit {count} reviews to unlock full access.',
  browse_title: 'Explore the brand directory',
  browse_description: 'See what other creators are saying.',
}

// Helper to get content - will be replaced by Supabase fetch
export function getSiteSettings(): SiteSettings {
  return defaultSiteSettings
}

export function getLandingContent(): LandingContent {
  return defaultLandingContent
}

export function getGuidelinesContent(): GuidelinesContent {
  return defaultGuidelinesContent
}

export function getLegalContent(): LegalContent {
  return defaultLegalContent
}
