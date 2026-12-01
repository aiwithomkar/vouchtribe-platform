import { Resend } from 'resend'
import { createAdminClient } from '@/lib/supabase/admin'
import { loadTemplate, substituteVariables } from './template-loader'

function getResend() {
  if (!process.env.RESEND_API_KEY) return null
  return new Resend(process.env.RESEND_API_KEY)
}

const FROM_EMAIL = 'VouchTribe <noreply@vouchtribe.example.invalid>'

export async function sendApplicationReceived(email: string) {
  const resend = getResend()
  if (!resend) return

  const template = await loadTemplate('application_received', {
    subject: 'Application received - check your DMs',
    body_html: `
      <p>Hey, thanks for applying! We've got it.</p>
      <p>Watch your Instagram DMs - we'll message you within 48 hours.</p>
      <p>Talk soon,<br/>Team VouchTribe</p>
    `,
  })
  if (!template) return

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: template.subject,
    html: template.body_html,
  }).catch((err) => { console.error('[Email send failed]:', err) })
}

export async function sendApplicationApproved(email: string, isFoundingMember: boolean, magicLink: string | null) {
  const resend = getResend()
  if (!resend) return

  // Pre-render conditional fragments before substitution.
  // The button points at the one-click magic link when available (Supabase OTP
  // expiry is 24h); otherwise it falls back to /login. The expiry/fallback note
  // gives a self-serve path if the embedded link is stale.
  // NOTE: the application_approved template (migration 0014) declares four
  // variables — login_url, cta_text, magic_link_expiry_note, founding_member_line.
  // All four MUST be substituted or the unfilled {{...}} leaks into the email.
  const loginUrl = `${process.env.NEXT_PUBLIC_APP_URL}/login`
  const buttonUrl = magicLink ?? loginUrl
  const ctaText = 'Log in to VouchTribe →'
  const expiryNote = magicLink
    ? `<p style="color:#666;font-size:13px;">Link not working or expired? Go to <a href="${loginUrl}">vouchtribe.example.invalid/login</a> to get a fresh one.</p>`
    : `<p style="color:#666;font-size:13px;">Enter your email on the login page and we'll send you a link - no password needed.</p>`
  const foundingMemberLine = isFoundingMember
    ? '<p><strong>✨ You\'re one of the first 500 - Founding Member perks unlocked!</strong></p>'
    : ''

  const raw = await loadTemplate('application_approved', {
    subject: "You're in! Log in to get started",
    body_html: `
      <p>Hey creator, you're approved!</p>
      <p>You're now a VouchTribe member. Submit your first 3 reviews to unlock full access - takes about 10 minutes each.</p>
      <p><a href="{{login_url}}" style="background:#1F4F35;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;font-weight:600;">{{cta_text}}</a></p>
      {{magic_link_expiry_note}}
      {{founding_member_line}}
      <p>See you inside,<br/>Team VouchTribe</p>
    `,
  })
  if (!raw) return

  const template = substituteVariables(raw, {
    login_url: buttonUrl,
    cta_text: ctaText,
    magic_link_expiry_note: expiryNote,
    founding_member_line: foundingMemberLine,
  })

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: template.subject,
    html: template.body_html,
  }).catch((err) => { console.error('[Email send failed]:', err) })
}

export async function sendApplicationRejected(email: string) {
  const resend = getResend()
  if (!resend) return

  const template = await loadTemplate('application_rejected', {
    subject: "Thanks for applying - here's what's next",
    body_html: `
      <p>Hey,</p>
      <p>Thanks for your interest. Right now we're only letting in creators with 5K+ followers and at least one real collab.</p>
      <p>Reapply anytime once you hit the mark.</p>
      <p>Team VouchTribe</p>
    `,
  })
  if (!template) return

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: template.subject,
    html: template.body_html,
  }).catch((err) => { console.error('[Email send failed]:', err) })
}

export async function sendAccessUnlocked(email: string) {
  const resend = getResend()
  if (!resend) return

  const raw = await loadTemplate('access_unlocked', {
    subject: "You're fully unlocked - welcome to the crew",
    body_html: `
      <p>Hell yes! Your 3 reviews are done.</p>
      <p>You now have full access to reviews, rates, red flags, and brands active in your niche.</p>
      <p>Thanks for helping build this.</p>
      <p><a href="{{app_url}}/dashboard" style="background:#1F4F35;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;">Open VouchTribe</a></p>
    `,
  })
  if (!raw) return

  const template = substituteVariables(raw, {
    app_url: process.env.NEXT_PUBLIC_APP_URL ?? '',
  })

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: template.subject,
    html: template.body_html,
  }).catch((err) => { console.error('[Email send failed]:', err) })
}

export async function sendDisputeNotification(email: string) {
  const resend = getResend()
  if (!resend) return

  const template = await loadTemplate('dispute_notification', {
    subject: 'Quick update on one of your reviews',
    body_html: `
      <p>Hey, a brand disputed one of your reviews.</p>
      <p>We're looking into it and might ask for evidence privately (you stay 100% anonymous). No stress - we've got you.</p>
      <p>Team VouchTribe</p>
    `,
  })
  if (!template) return

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: template.subject,
    html: template.body_html,
  }).catch((err) => { console.error('[Email send failed]:', err) })
}

export async function sendDisputeResolved(email: string, decision: 'kept' | 'removed', reason?: string) {
  const resend = getResend()
  if (!resend) return

  // Pre-render outcome body before substitution
  const disputeBody = decision === 'kept'
    ? '<p>Good news - your review stays live. Thanks for keeping it real.</p>'
    : `<p>Your review was removed after the dispute check.${reason ? ` Reason: ${reason}` : ''}</p><p>Hit us up if you have questions.</p>`

  const raw = await loadTemplate('dispute_resolved', {
    subject: 'Your review dispute is resolved',
    body_html: `<p>Hey,</p>{{dispute_body}}<p>Team VouchTribe</p>`,
  })
  if (!raw) return

  const template = substituteVariables(raw, { dispute_body: disputeBody })

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: template.subject,
    html: template.body_html,
  }).catch((err) => { console.error('[Email send failed]:', err) })
}

export async function sendReviewApproved(email: string, brandName: string) {
  const resend = getResend()
  if (!resend) return

  const raw = await loadTemplate('review_approved', {
    subject: 'Your review is now live',
    body_html: `
      <p>Hey,</p>
      <p>Your review for <strong>{{brand_name}}</strong> is live. Thanks for helping other creators dodge the same headache.</p>
      <p><a href="{{app_url}}/brands" style="background:#1F4F35;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;">Browse brands</a></p>
      <p>Team VouchTribe</p>
    `,
  })
  if (!raw) return

  const template = substituteVariables(raw, {
    brand_name: brandName,
    app_url: process.env.NEXT_PUBLIC_APP_URL ?? '',
  })

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: template.subject,
    html: template.body_html,
  }).catch((err) => { console.error('[Email send failed]:', err) })
}

export async function sendReviewRejected(email: string, brandName: string, reason: string) {
  const resend = getResend()
  if (!resend) return

  const raw = await loadTemplate('review_rejected', {
    subject: 'Update on your review submission',
    body_html: `
      <p>Hey,</p>
      <p>Your review for <strong>{{brand_name}}</strong> didn't get approved.{{reason_line}}</p>
      <p>Make sure it follows the guidelines and try again.</p>
      <p>Team VouchTribe</p>
    `,
  })
  if (!raw) return

  const template = substituteVariables(raw, {
    brand_name: brandName,
    reason_line: reason ? ` Reason: ${reason}` : '',
  })

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: template.subject,
    html: template.body_html,
  }).catch((err) => { console.error('[Email send failed]:', err) })
}

/**
 * Red flag alert - NON-transactional. Gated on the user's
 * `profiles.notification_preferences.red_flag_alerts` opt-in.
 *
 * Pass `userId` so we can look up their preference. If the lookup fails
 * (transient DB error, missing row), we fail OPEN - sending the alert anyway.
 * Better to over-notify than to silently drop a payment-related warning.
 */
export async function sendRedFlagAlert(
  email: string,
  brandName: string,
  brandSlug: string,
  userId: string
) {
  const resend = getResend()
  if (!resend) return

  // Check user preference - skip if they've opted out.
  try {
    const supabase = createAdminClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: profile } = await (supabase as any)
      .from('profiles')
      .select('notification_preferences')
      .eq('id', userId)
      .single() as { data: { notification_preferences?: { red_flag_alerts?: boolean } } | null }

    if (profile?.notification_preferences?.red_flag_alerts === false) {
      console.log('[sendRedFlagAlert] User opted out, skipping')
      return
    }
  } catch (err) {
    console.error('[sendRedFlagAlert] Preference check failed, sending anyway:', err)
    // Fail-open intentionally - see fn doc.
  }

  const raw = await loadTemplate('red_flag_alert', {
    subject: `⚠️ {{brand_name}} just got flagged`,
    body_html: `
      <p>Hey,</p>
      <p>Multiple creators flagged <strong>{{brand_name}}</strong> for payment issues. Better check before you collab.</p>
      <p><a href="{{app_url}}/brands/{{brand_slug}}" style="background:#1F4F35;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;">View brand page</a></p>
      <p style="color:#666;font-size:13px;margin-top:24px;">Don't want these alerts? <a href="{{app_url}}/settings/notifications">Manage your preferences</a></p>
      <p>Team VouchTribe</p>
    `,
  })
  if (!raw) return

  const template = substituteVariables(raw, {
    brand_name: brandName,
    brand_slug: brandSlug,
    app_url: process.env.NEXT_PUBLIC_APP_URL ?? '',
  })

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: template.subject,
    html: template.body_html,
  }).catch((err) => { console.error('[Email send failed]:', err) })
}


// ─── Onboarding sequence ─────────────────────────────────────────────────────
// Three nurture emails sent by the daily Netlify Scheduled Function
// (netlify/functions/onboarding-emails.ts) after a creator is approved.
// Each fires exactly once, tracked in onboarding_email_log.

export async function sendOnboardingDay1(email: string, appUrl: string) {
  const resend = getResend()
  if (!resend) return

  const raw = await loadTemplate('onboarding_day1', {
    subject: "You're in — here's how VouchTribe works",
    body_html: `
      <p>Hey,</p>
      <p>Welcome to VouchTribe. You're now a verified creator.</p>
      <p>Here's what you can do right now:</p>
      <ul>
        <li><strong>Browse brand reviews</strong> — see how other creators rated brands on pay, creative freedom, and communication.</li>
        <li><strong>Write a review</strong> — share your own collab experiences anonymously. Every review brings you closer to full access.</li>
      </ul>
      <p><a href="{{app_url}}/brands" style="background:#1F4F35;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;">Browse the brand directory →</a></p>
      <p>Team VouchTribe</p>
    `,
  })
  if (!raw) return

  const template = substituteVariables(raw, { app_url: appUrl })
  await resend.emails.send({
    from: FROM_EMAIL, to: email, subject: template.subject, html: template.body_html,
  }).catch((err) => { console.error('[sendOnboardingDay1 failed]:', err) })
}

export async function sendOnboardingDay3(email: string, appUrl: string, reviewsNeeded: number) {
  const resend = getResend()
  if (!resend) return

  const raw = await loadTemplate('onboarding_day3', {
    subject: 'Write your first review — takes 3 minutes',
    body_html: `
      <p>Hey,</p>
      <p>VouchTribe only works because creators share honestly. Your experience — good or bad — helps someone else make a smarter decision before their next collab.</p>
      <p>Writing {{reviews_needed}} reviews unlocks your full access to see all brand ratings and creator experiences.</p>
      <p><a href="{{app_url}}/reviews/new" style="background:#1F4F35;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;">Write your first review →</a></p>
      <p>It takes about 3 minutes. Anonymous. No brand can see your name.</p>
      <p>Team VouchTribe</p>
    `,
  })
  if (!raw) return

  const template = substituteVariables(raw, {
    app_url: appUrl,
    reviews_needed: String(reviewsNeeded),
  })
  await resend.emails.send({
    from: FROM_EMAIL, to: email, subject: template.subject, html: template.body_html,
  }).catch((err) => { console.error('[sendOnboardingDay3 failed]:', err) })
}

export async function sendOnboardingDay7(email: string, appUrl: string) {
  const resend = getResend()
  if (!resend) return

  const raw = await loadTemplate('onboarding_day7', {
    subject: 'What creators are sharing on VouchTribe',
    body_html: `
      <p>Hey,</p>
      <p>Creators are actively reviewing brands on VouchTribe — payment timelines, creative freedom, contract red flags.</p>
      <p>You're one or two reviews away from seeing everything they're saying.</p>
      <p><a href="{{app_url}}/brands" style="background:#1F4F35;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0;">See what's being shared →</a></p>
      <p>Team VouchTribe</p>
    `,
  })
  if (!raw) return

  const template = substituteVariables(raw, { app_url: appUrl })
  await resend.emails.send({
    from: FROM_EMAIL, to: email, subject: template.subject, html: template.body_html,
  }).catch((err) => { console.error('[sendOnboardingDay7 failed]:', err) })
}
