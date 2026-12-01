'use client'

import { useState, useCallback } from 'react'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { analytics } from '@/lib/analytics'
import { Button } from '@/components/ui/Button'
import { FOLLOWER_BAND_LABELS } from '@/types/database'
import { CheckCircle, Loader2 } from 'lucide-react'
import { Turnstile } from '@/components/Turnstile'
import type { ApplyContent } from '@/lib/content'

const followerOptions = Object.entries(FOLLOWER_BAND_LABELS).map(([value, label]) => ({ value, label }))

// Client form. Static copy comes from `content` (CMS-editable via the 'apply'
// key); `supportEmail` is the single-source-of-truth address from settings.
// Interpolated / transient / logic-driven strings stay hardcoded here.
export function ApplyForm({ content, supportEmail }: { content: ApplyContent; supportEmail: string }) {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Progressive form state
  const [platform, setPlatform] = useState('')
  const [instagramHandle, setInstagramHandle] = useState('')
  const [youtubeChannel, setYoutubeChannel] = useState('')
  const [followerBand, setFollowerBand] = useState('')
  const [ytFollowerBand, setYtFollowerBand] = useState('')

  // Turnstile captcha
  const [turnstileToken, setTurnstileToken] = useState('')

  // YouTube auto-fetch state
  const [ytFetching, setYtFetching] = useState(false)
  const [ytSubscribers, setYtSubscribers] = useState<string | null>(null)
  const [ytDebounce, setYtDebounce] = useState<ReturnType<typeof setTimeout> | null>(null)

  const fetchYouTubeSubscribers = useCallback((channel: string) => {
    if (ytDebounce) clearTimeout(ytDebounce)
    if (channel.length < 3) {
      setYtSubscribers(null)
      return
    }
    const timeout = setTimeout(async () => {
      setYtFetching(true)
      try {
        const res = await fetch(`/api/youtube?channel=${encodeURIComponent(channel)}`)
        const data = await res.json()
        if (data.subscribers != null) {
          setYtSubscribers(data.subscriberFormatted)
          // Auto-select the follower band
          if (platform === 'youtube') {
            setFollowerBand(data.followerBand)
          } else {
            setYtFollowerBand(data.followerBand)
          }
        }
      } catch {
        // Silently fail - user can still select manually
      } finally {
        setYtFetching(false)
      }
    }, 800)
    setYtDebounce(timeout)
  }, [platform, ytDebounce])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const form = new FormData(e.currentTarget)
    const data = {
      full_name: form.get('full_name') as string,
      email: form.get('email') as string,
      instagram_handle: instagramHandle.replace('@', '') || null,
      youtube_channel: youtubeChannel || null,
      platform,
      // Niche removed from the form - admin or member fills this later.
      // Sent explicitly as [] so the API's NOT NULL niche column gets a
      // valid value and the receiving handler can short-circuit length checks.
      niche: [],
      follower_band: followerBand,
      yt_follower_band: platform === 'both' ? ytFollowerBand : null,
      why_join: (form.get('why_join') as string) || null,
      turnstile_token: turnstileToken,
    }

    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const body = await res.json()
        throw new Error(body.error || 'Something went wrong')
      }

      analytics.applicationSubmitted('', followerBand)
      setSubmitted(true)
      // Scroll to top so the confirmation is visible, not stranded mid-page (mobile).
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 md:py-24">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <CheckCircle size={20} className="text-primary shrink-0" />
            <h3 className="font-semibold text-foreground">{content.confirmation_heading}</h3>
          </div>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">{content.confirmation_next_heading}</p>
            <ol className="space-y-1.5 list-none">
              <li className="flex gap-2"><span className="text-primary font-medium">1.</span> {content.confirmation_step1}</li>
              <li className="flex gap-2"><span className="text-primary font-medium">2.</span> {content.confirmation_step2}</li>
              <li className="flex gap-2"><span className="text-primary font-medium">3.</span> {content.confirmation_step3}</li>
            </ol>
          </div>
          <p className="text-xs text-muted-foreground">
            Questions? Email <a href={`mailto:${supportEmail}`} className="text-primary hover:underline">{supportEmail}</a>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-2xl font-bold text-foreground mb-2">{content.page_title}</h1>
      <p className="text-muted-foreground mb-8">{content.page_subtitle}</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic info */}
        <Input id="full_name" name="full_name" label={content.full_name_label} placeholder={content.full_name_placeholder} required />
        <Input id="email" name="email" type="email" label={content.email_label} placeholder={content.email_placeholder} required />

        {/* Platform selection — option VALUES are fixed; only labels are CMS-editable */}
        <Select
          id="platform"
          label={content.platform_label}
          value={platform}
          onChange={(e) => {
            setPlatform(e.target.value)
            setInstagramHandle('')
            setYoutubeChannel('')
            setFollowerBand('')
            setYtFollowerBand('')
          }}
          options={[
            { value: 'instagram', label: content.platform_option_instagram },
            { value: 'youtube', label: content.platform_option_youtube },
            { value: 'both', label: content.platform_option_both },
          ]}
          placeholder={content.platform_placeholder}
          required
        />

        {/* Handle(s) — rendered based on platform */}
        {(platform === 'instagram' || platform === 'both') && (
          <div>
            <Input
              id="instagram_handle"
              label={content.instagram_handle_label}
              placeholder={content.instagram_handle_placeholder}
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
              required
            />
            <p className="text-xs text-stone-500 mt-2">{content.instagram_verification_note}</p>
          </div>
        )}
        {(platform === 'youtube' || platform === 'both') && (
          <div>
            <Input
              id="youtube_channel"
              label={content.youtube_channel_label}
              placeholder={content.youtube_channel_placeholder}
              value={youtubeChannel}
              onChange={(e) => {
                setYoutubeChannel(e.target.value)
                fetchYouTubeSubscribers(e.target.value)
              }}
              required
            />
            {/* Transient state — stays hardcoded */}
            {ytFetching && (
              <p className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                <Loader2 size={12} className="animate-spin" /> Looking up subscribers...
              </p>
            )}
            {ytSubscribers && !ytFetching && (
              <p className="text-xs text-success mt-1">
                Found: {ytSubscribers} subscribers (auto-selected below)
              </p>
            )}
          </div>
        )}

        {/* Follower / subscriber count — conditional labels stay in code (platform-driven) */}
        {(platform === 'instagram' || platform === 'both') && (
          <Select
            id="follower_band"
            label={platform === 'both' ? 'Instagram Followers' : 'Follower Count'}
            value={followerBand}
            onChange={(e) => setFollowerBand(e.target.value)}
            options={followerOptions}
            placeholder={content.follower_band_placeholder}
            required
          />
        )}
        {platform === 'youtube' && (
          <Select
            id="follower_band"
            label="Subscriber Count"
            value={followerBand}
            onChange={(e) => setFollowerBand(e.target.value)}
            options={followerOptions}
            placeholder={content.follower_band_placeholder}
            required
          />
        )}
        {platform === 'both' && (
          <Select
            id="yt_follower_band"
            label="YouTube Subscribers"
            value={ytFollowerBand}
            onChange={(e) => setYtFollowerBand(e.target.value)}
            options={followerOptions}
            placeholder={content.follower_band_placeholder}
            required
          />
        )}

        <Textarea
          id="why_join"
          name="why_join"
          label={content.why_join_label}
          placeholder={content.why_join_placeholder}
          maxLength={150}
          rows={3}
        />

        <Turnstile
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ''}
          onVerify={setTurnstileToken}
        />

        {error && (
          <div className="rounded-lg bg-red-flag-bg p-3 text-sm text-red-flag">{error}</div>
        )}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Submitting...' : content.submit_button}
        </Button>
      </form>
    </div>
  )
}
