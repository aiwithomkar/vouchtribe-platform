'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { CheckCircle, XCircle, Send } from 'lucide-react'

/**
 * Action buttons for the application detail page.
 *
 * State machine (matches the admin/applications PATCH route):
 *   pending  → "DM Sent"  → dm_sent
 *   pending  → "Reject"   → rejected
 *   dm_sent  → "Verify"   → verified  (creates auth user, profile, sends email)
 *   verified → no actions (terminal)
 *   rejected → no actions (terminal)
 *
 * After any action we router.refresh() to re-fetch the server-rendered detail
 * page so the new status pills + any new metadata (verified_at, etc.) show up
 * immediately. Soft refresh - no full reload.
 */
export function ApplicationActions({
  applicationId,
  status,
}: {
  applicationId: string
  status: string
}) {
  const router = useRouter()
  const [pending, setPending] = useState<'dm_sent' | 'verify' | 'reject' | null>(null)

  async function run(action: 'dm_sent' | 'verify' | 'reject') {
    setPending(action)
    try {
      const res = await fetch(`/api/admin/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        alert(data.error ?? `Action failed (${res.status})`)
        return
      }
      router.refresh()
    } catch (err) {
      console.error('[ApplicationActions]', err)
      alert('Network error. Try again.')
    } finally {
      setPending(null)
    }
  }

  if (status === 'verified') {
    return (
      <p className="text-sm text-emerald-700 mt-6 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200">
        ✓ Verified. Profile created and approval email sent.
      </p>
    )
  }

  if (status === 'rejected') {
    return (
      <p className="text-sm text-stone-600 mt-6 px-4 py-3 rounded-lg bg-stone-50 border border-stone-200">
        Rejected. Rejection email sent.
      </p>
    )
  }

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {status === 'pending' && (
        <>
          <Button onClick={() => run('dm_sent')} disabled={pending !== null} variant="outline">
            <Send size={14} className="mr-1.5" />
            {pending === 'dm_sent' ? 'Marking…' : 'Mark DM Sent'}
          </Button>
          <Button onClick={() => run('reject')} disabled={pending !== null} variant="destructive">
            <XCircle size={14} className="mr-1.5" />
            {pending === 'reject' ? 'Rejecting…' : 'Reject'}
          </Button>
        </>
      )}
      {status === 'dm_sent' && (
        <>
          <Button onClick={() => run('verify')} disabled={pending !== null}>
            <CheckCircle size={14} className="mr-1.5" />
            {pending === 'verify' ? 'Verifying…' : 'Verify & Approve'}
          </Button>
          <Button onClick={() => run('reject')} disabled={pending !== null} variant="destructive">
            <XCircle size={14} className="mr-1.5" />
            {pending === 'reject' ? 'Rejecting…' : 'Reject'}
          </Button>
        </>
      )}
    </div>
  )
}
