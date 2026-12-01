'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { SAFE_REVIEW_COLUMNS } from '@/lib/safe-columns'
import { BackLink } from '@/components/BackLink'
import { ReviewCard } from '@/components/ReviewCard'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { FOLLOWER_BAND_LABELS, PLATFORM_LABELS, type Profile, type Review } from '@/types/database'
import { formatDate } from '@/lib/utils'
import { Star, Ban, CheckCircle } from 'lucide-react'

interface OriginalApplication {
  id: string
  email: string
  full_name: string
  why_join: string | null
  follower_band: string
  city: string
  niche: string[]
  platform: string
  created_at: string
}

export default function MemberDetailPage() {
  const params = useParams()
  const memberId = params.id as string
  const [profile, setProfile] = useState<Profile | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [application, setApplication] = useState<OriginalApplication | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => { load() }, [memberId])

  async function load() {
    const supabase = createClient()
    const { data: p } = await supabase
      .from('profiles')
      .select('id, created_at, instagram_handle, platform, niche, follower_band, city, role, review_count, is_founding_member, is_active, is_agency_managed, agency_name, is_dm_verified')
      .eq('id', memberId)
      .single()

    setProfile(p as unknown as Profile | null)

    if (p) {
      const { data: r } = await supabase
        .from('reviews')
        .select(SAFE_REVIEW_COLUMNS)
        .eq('reviewer_id', memberId)
        .order('created_at', { ascending: false })

      setReviews((r as unknown as Review[]) ?? [])

      // Fetch the source application separately. We don't try to embed via
      // PostgREST's foreign-key syntax because the embedded shape silently
      // returns null on RLS denial - making bugs hard to spot. A separate
      // query fails loudly if anything's wrong with the FK or grants.
      const appId = (p as unknown as { application_id?: string | null }).application_id
      if (appId) {
        const { data: a } = await supabase
          .from('applications')
          .select('id, email, full_name, why_join, follower_band, city, niche, platform, created_at')
          .eq('id', appId)
          .single()
        setApplication((a as unknown as OriginalApplication | null) ?? null)
      }
    }

    setLoading(false)
  }

  async function handleSuspend(action: 'suspend' | 'unsuspend') {
    setActionLoading(true)
    await fetch('/api/admin/members', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ member_id: memberId, action }),
    })
    await load()
    setActionLoading(false)
  }

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading member...</div>
  if (!profile) return <div className="text-center py-12 text-muted-foreground">Member not found</div>

  return (
    <div>
      <BackLink href="/admin/members" label="Back to members" />

      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-foreground">@{profile.instagram_handle}</h1>
            {profile.is_founding_member && <Star size={18} className="text-secondary" />}
            {!profile.is_active && <Badge variant="destructive">Suspended</Badge>}
          </div>
          <p className="text-muted-foreground mt-1">
            {profile.city} · {PLATFORM_LABELS[profile.platform]} · {FOLLOWER_BAND_LABELS[profile.follower_band]} · Joined {formatDate(profile.created_at)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={actionLoading}
            onClick={async () => {
              setActionLoading(true)
              const isDmVerified = (profile as unknown as { is_dm_verified?: boolean }).is_dm_verified
              await fetch(`/api/admin/members/${profile.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_dm_verified: !isDmVerified }),
              })
              await load()
              setActionLoading(false)
            }}
          >
            {(profile as unknown as { is_dm_verified?: boolean }).is_dm_verified
              ? <><CheckCircle size={14} className="mr-1 text-primary" /> DM Verified</>
              : 'Mark as DM Verified'
            }
          </Button>
          {profile.is_active ? (
            <Button variant="destructive" size="sm" onClick={() => handleSuspend('suspend')} disabled={actionLoading}>
              <Ban size={14} className="mr-1" /> Suspend
            </Button>
          ) : (
            <Button size="sm" onClick={() => handleSuspend('unsuspend')} disabled={actionLoading}>
              <CheckCircle size={14} className="mr-1" /> Unsuspend
            </Button>
          )}
        </div>
      </div>

      {/* Profile details */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-bold">{profile.review_count}</p>
          <p className="text-xs text-muted-foreground">Reviews</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-medium">{profile.role.replace('_', ' ')}</p>
          <p className="text-xs text-muted-foreground">Role</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-medium">{profile.niche.join(', ')}</p>
          <p className="text-xs text-muted-foreground">Niche</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-medium">{(profile as unknown as Record<string, unknown>).is_agency_managed ? `Yes - ${(profile as unknown as Record<string, unknown>).agency_name || 'unnamed'}` : 'No'}</p>
          <p className="text-xs text-muted-foreground">Agency Managed</p>
        </div>
      </div>

      {/* Original application - preserves the why_join essay + the
          follower band recorded at signup time, in case follower count
          drifted in the profile. Helps admins remember WHY they approved
          someone if reviewing later for moderation/suspension. */}
      {application && (
        <div className="rounded-xl border border-border bg-card p-6 mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            Original Application
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-3">
              <span className="text-muted-foreground w-40 shrink-0">Full name at signup</span>
              <span className="text-foreground">{application.full_name}</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-muted-foreground w-40 shrink-0">Email at signup</span>
              <a
                href={`mailto:${application.email}`}
                className="text-[#1F4F35] hover:underline break-all"
              >
                {application.email}
              </a>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-muted-foreground w-40 shrink-0">Follower band at signup</span>
              <span className="text-foreground">
                {FOLLOWER_BAND_LABELS[application.follower_band as keyof typeof FOLLOWER_BAND_LABELS] ?? application.follower_band}
              </span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-muted-foreground w-40 shrink-0">City</span>
              <span className="text-foreground">{application.city}</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-muted-foreground w-40 shrink-0">Niche</span>
              <span className="text-foreground">{application.niche.join(', ')}</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-muted-foreground w-40 shrink-0">Applied on</span>
              <span className="text-foreground">{formatDate(application.created_at)}</span>
            </div>
            {application.why_join && (
              <div className="pt-3 mt-3 border-t border-border">
                <p className="text-muted-foreground text-xs mb-2">Why they wanted to join</p>
                <p className="text-foreground whitespace-pre-wrap leading-relaxed">{application.why_join}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reviews by this member */}
      <h2 className="text-lg font-semibold text-foreground mb-4">Reviews by this member ({reviews.length})</h2>
      {reviews.length === 0 ? (
        <p className="text-muted-foreground">No reviews submitted.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} showActions={false} />
          ))}
        </div>
      )}
    </div>
  )
}
