'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'
import { createClient } from '@/lib/supabase/client'

interface Preferences {
  red_flag_alerts: boolean
  weekly_digest: boolean
}

const DEFAULT_PREFS: Preferences = {
  red_flag_alerts: true,
  weekly_digest: false,
}

/**
 * Notification preferences - opt-in/out for non-transactional emails.
 *
 * Transactional emails (application status, review approval, dispute) are
 * always sent because they're tied to direct user actions. Only NON-
 * transactional emails (red flag alerts, future weekly digest) are gated
 * on this page.
 *
 * Wired to profiles.notification_preferences (jsonb). The column was added
 * in migration 0011_notification_preferences.sql and defaults to
 * { red_flag_alerts: true, weekly_digest: false }.
 */
export default function NotificationsSettingsPage() {
  const { user } = useAuth()
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    const supabase = createClient()
    // Cast through `any` because notification_preferences was added in
    // migration 0011 - it'll appear in the generated Database type only after
    // the migration runs and types are regenerated. Until then, the column
    // exists in the DB but the type system doesn't know.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(supabase as any)
      .from('profiles')
      .select('notification_preferences')
      .eq('id', user.id)
      .single()
      .then(({ data, error }: { data: { notification_preferences?: Preferences } | null; error: { message: string } | null }) => {
        if (error) {
          // Most likely cause: migration 0011 not yet applied. Fall back to
          // defaults so the page is still usable; saving will surface the
          // real error then.
          console.warn('[NotificationsSettings] preference fetch failed:', error)
        } else if (data?.notification_preferences) {
          setPrefs({ ...DEFAULT_PREFS, ...data.notification_preferences })
        }
        setLoading(false)
      })
  }, [user])

  async function handleSave() {
    if (!user) return
    setSaving(true)
    setError(null)
    const supabase = createClient()
    // Same as above: cast until the column lands in generated types.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('profiles')
      .update({ notification_preferences: prefs })
      .eq('id', user.id)

    if (error) {
      setError(error.message)
    } else {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
    setSaving(false)
  }

  if (loading) {
    return <div className="max-w-2xl mx-auto p-6 text-sm text-gray-500">Loading…</div>
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Link href="/settings" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-[#1F4F35] mb-6">
        <ChevronLeft size={14} />
        Back to settings
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-2">Notification preferences</h1>
      <p className="text-sm text-gray-500 mb-8">
        Choose which non-essential emails you&apos;d like to receive. Critical emails (application status, review approval, dispute updates) are always sent.
      </p>

      <div className="space-y-3">
        <label className="flex items-start gap-3 p-4 rounded-lg border border-gray-200 hover:border-gray-300 cursor-pointer">
          <input
            type="checkbox"
            checked={prefs.red_flag_alerts}
            onChange={(e) => setPrefs({ ...prefs, red_flag_alerts: e.target.checked })}
            className="mt-1 w-4 h-4 accent-[#1F4F35]"
          />
          <div>
            <p className="font-medium text-gray-900">Red flag alerts</p>
            <p className="text-sm text-gray-500 mt-1">
              Get notified when a brand you&apos;ve reviewed gets flagged by multiple creators for payment issues.
            </p>
          </div>
        </label>

        <label className="flex items-start gap-3 p-4 rounded-lg border border-gray-200 hover:border-gray-300 cursor-pointer">
          <input
            type="checkbox"
            checked={prefs.weekly_digest}
            onChange={(e) => setPrefs({ ...prefs, weekly_digest: e.target.checked })}
            className="mt-1 w-4 h-4 accent-[#1F4F35]"
          />
          <div>
            <p className="font-medium text-gray-900">
              Weekly digest <span className="text-xs text-gray-400 ml-2">(coming soon)</span>
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Top brands, new reviews in your niche, and trending alerts every Monday.
            </p>
          </div>
        </label>
      </div>

      {error && (
        <p className="mt-4 text-sm text-red-600">
          Couldn&apos;t save: {error}
        </p>
      )}

      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-6 px-6 py-2.5 bg-[#1F4F35] text-white rounded-full font-medium hover:bg-[#163827] transition-colors disabled:opacity-50"
      >
        {saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save preferences'}
      </button>
    </div>
  )
}
