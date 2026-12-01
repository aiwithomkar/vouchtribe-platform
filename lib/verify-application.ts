import { createAdminClient } from '@/lib/supabase/admin'
import { sendApplicationApproved } from '@/lib/email/resend'
import { sendSlackNotification } from '@/lib/slack'
import { loadPlatformSettings } from '@/lib/platform-settings'
import { logAuditAction } from '@/lib/audit'
import type { FollowerBand, PlatformType } from '@/types/database'

interface ApplicationData {
  id: string
  email: string
  instagram_handle: string
  platform: PlatformType
  niche: string[]
  follower_band: FollowerBand
}

interface VerifyOptions {
  /** ID of the admin user taking the action. Pass null for system auto-approvals. */
  adminUserId: string | null
  /** Optional notes to record on the application row. */
  adminNotes?: string | null
  /** If true, sets auto_approved=true on the application row. */
  isAutoApproved?: boolean
}

interface VerifyResult {
  success: boolean
  error?: string
}

/**
 * Core application verification logic.
 *
 * Called by both:
 *   - app/api/admin/applications/[id]/route.ts (human admin clicking "Verify & Approve")
 *   - app/api/applications/route.ts (YouTube auto-approval on submission)
 *
 * Keeping this in one place ensures both paths stay in sync. Any fix or
 * feature added here (e.g. new profile fields, new email template) is
 * automatically available to both callers.
 *
 * Does NOT throw — returns { success: false, error } on failure so callers
 * can decide how to respond (HTTP 500 vs. fall-through to pending).
 */
export async function verifyApplication(
  app: ApplicationData,
  options: VerifyOptions
): Promise<VerifyResult> {
  const adminClient = createAdminClient()
  const { adminUserId, adminNotes, isAutoApproved = false } = options

  // Re-check founding-member count at approval time — not at submission time.
  // Counting at submission lets rejected applicants permanently consume slots.
  const platformSettings = await loadPlatformSettings()
  const { count: foundingCount, error: countErr } = await adminClient
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('is_founding_member', true)

  if (foundingCount === null) {
    console.warn('[verify-application] founding count null - RLS-as-zero suspected:', countErr?.message)
  }
  const isFoundingMember = (foundingCount ?? 0) < platformSettings.founding_member_threshold

  // Create auth user
  const { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
    email: app.email,
    email_confirm: true,
    password: crypto.randomUUID(), // temporary random password; creator logs in via magic link
  })

  if (authError) {
    console.error('[verify-application] createUser failed:', authError.message)
    return { success: false, error: authError.message }
  }

  // Create profile
  const { error: profileError } = await adminClient.from('profiles').insert({
    id: authUser.user.id,
    application_id: app.id,
    instagram_handle: app.instagram_handle,
    platform: app.platform,
    niche: app.niche,
    follower_band: app.follower_band,
    is_founding_member: isFoundingMember,
  })

  if (profileError) {
    console.error('[verify-application] profile insert failed:', profileError.message)
    // Best-effort cleanup — delete the auth user we just created
    await adminClient.auth.admin.deleteUser(authUser.user.id).catch(() => {})
    return { success: false, error: profileError.message }
  }

  // Update application status
  await adminClient
    .from('applications')
    .update({
      status: 'verified',
      verified_at: new Date().toISOString(),
      admin_notes: adminNotes ?? null,
      founding_member: isFoundingMember,
      auto_approved: isAutoApproved,
    })
    .eq('id', app.id)

  // Generate a one-click magic link for the approval email. Supabase OTP
  // expiry is set to 24h, so an embedded link stays valid for the fast path
  // (one email, one click). The link routes through /auth/callback to do the
  // PKCE exchange, then forwards to /dashboard.
  //
  // If generateLink fails for any reason, fall back to null — the email then
  // shows the /login fallback (request a fresh link) instead of breaking the
  // whole approval. Never let a link-generation hiccup fail the approval.
  let magicLink: string | null = null
  try {
    const { data: linkData, error: linkErr } = await adminClient.auth.admin.generateLink({
      type: 'magiclink',
      email: app.email,
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/dashboard`,
      },
    })
    if (linkErr) {
      console.warn('[verify-application] generateLink failed, using /login fallback:', linkErr.message)
    } else {
      magicLink = linkData?.properties?.action_link ?? null
    }
  } catch (err) {
    console.warn('[verify-application] generateLink threw, using /login fallback:', err)
  }

  // Send approval email with the embedded magic link (or null → /login fallback)
  await sendApplicationApproved(app.email, isFoundingMember, magicLink)
    .catch((err) => { console.error('[verify-application] email failed:', err) })

  // Audit log
  if (adminUserId) {
    await logAuditAction(adminUserId, 'application_verified', 'applications', app.id, {
      email: app.email,
      is_founding_member: isFoundingMember,
      auto_approved: isAutoApproved,
    })
  }

  // Slack notification
  await sendSlackNotification(
    isAutoApproved ? '🤖 *Application auto-approved (YouTube)*' : '✅ *Application approved*',
    {
      'Creator': `@${app.instagram_handle}`,
      'Email': app.email,
      'Founding member': isFoundingMember ? 'yes' : 'no',
      'Auto-approved': isAutoApproved ? 'yes' : 'no',
      'Approved at': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    },
  ).catch(() => {})

  return { success: true }
}
