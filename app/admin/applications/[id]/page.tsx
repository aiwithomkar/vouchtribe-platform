import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { ChevronLeft, ExternalLink } from 'lucide-react'
import { FOLLOWER_BAND_LABELS, PLATFORM_LABELS } from '@/types/database'
import type { Application } from '@/types/database'
import { ApplicationActions } from './ApplicationActions'

/**
 * Admin: full application detail view.
 *
 * Server Component - fetches all fields (no SAFE_* column list because this
 * is admin-only and the privileged surface). Mutations (DM Sent / Verify /
 * Reject) live in the ApplicationActions client child so this page can stay
 * server-rendered for a fast TTFB.
 */
export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const adminClient = createAdminClient()

  const { data: app, error } = await adminClient
    .from('applications')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !app) notFound()

  const application = app as Application

  // Pre-format dates server-side so output is stable across renders + can be
  // SSR'd. Indian locale to match the admin team's region.
  const fmt = (iso: string | null) =>
    iso ? new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '-'

  const niches = Array.isArray(application.niche)
    ? application.niche.join(', ')
    : (application.niche as unknown as string) ?? '-'

  return (
    <div className="max-w-3xl mx-auto p-6">
      <Link
        href="/admin/applications"
        className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-[#1F4F35] mb-4"
      >
        <ChevronLeft size={14} />
        Back to applications
      </Link>

      <div className="rounded-xl border border-border bg-card p-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6 gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-foreground truncate">{application.full_name}</h1>
            <p className="text-sm text-muted-foreground mt-1">@{application.instagram_handle}</p>
          </div>
          <StatusBadge status={application.status} />
        </div>

        {/* Contact & Identity */}
        <Section title="Contact & Identity">
          <Field label="Full name" value={application.full_name} />
          <Field label="Email" value={application.email} mailto />
          <Field
            label="Instagram"
            value={`@${application.instagram_handle}`}
            href={`https://instagram.com/${application.instagram_handle}`}
            external
          />
          <Field label="Platform" value={PLATFORM_LABELS[application.platform] ?? application.platform} />
        </Section>

        {/* Creator profile */}
        <Section title="Creator Profile">
          <Field label="Niche" value={niches} />
          <Field
            label="Follower band"
            value={FOLLOWER_BAND_LABELS[application.follower_band] ?? application.follower_band}
          />
          <Field label="City" value={application.city} />
        </Section>

        {/* Why join - most important field for review */}
        {application.why_join && (
          <Section title="Why they want to join">
            <p className="text-sm text-foreground-body whitespace-pre-wrap leading-relaxed">
              {application.why_join}
            </p>
          </Section>
        )}

        {/* Application metadata */}
        <Section title="Application Metadata">
          <Field label="Submitted" value={fmt(application.created_at)} />
          <Field label="Status" value={application.status} />
          {application.dm_sent_at && <Field label="DM sent at" value={fmt(application.dm_sent_at)} />}
          {application.verified_at && <Field label="Verified at" value={fmt(application.verified_at)} />}
          {application.admin_notes && <Field label="Admin notes" value={application.admin_notes} />}
          <Field
            label="Founding member?"
            value="Decided at approval - see /founding-members for current count"
          />
        </Section>
      </div>

      {/* Actions live in a client child so the rest of the page stays server-rendered */}
      <ApplicationActions
        applicationId={application.id}
        status={application.status}
      />
    </div>
  )
}

/* ────────────────────────── small server-component helpers ───────────────────────── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6 pb-6 border-b border-border last:border-0 last:pb-0 last:mb-0">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
        {title}
      </h2>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function Field({
  label,
  value,
  href,
  external,
  mailto,
}: {
  label: string
  value: string
  href?: string
  external?: boolean
  mailto?: boolean
}) {
  const link = href ?? (mailto ? `mailto:${value}` : undefined)
  return (
    <div className="flex items-start gap-3 text-sm">
      <span className="text-muted-foreground w-32 shrink-0">{label}</span>
      <div className="flex-1 min-w-0 break-words">
        {link ? (
          <a
            href={link}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="text-[#1F4F35] hover:underline inline-flex items-center gap-1"
          >
            {value}
            {external && <ExternalLink size={12} />}
          </a>
        ) : (
          <span className="text-foreground">{value}</span>
        )}
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-900',
    dm_sent: 'bg-blue-100 text-blue-900',
    verified: 'bg-emerald-100 text-emerald-900',
    rejected: 'bg-stone-100 text-stone-700',
  }
  return (
    <span
      className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${styles[status] ?? styles.pending}`}
    >
      {status}
    </span>
  )
}
