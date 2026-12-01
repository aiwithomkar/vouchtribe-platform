'use client'
import { BackLink } from "@/components/BackLink"

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { Button } from '@/components/ui/Button'
import { AlertTriangle, Trash2, Mail, Bell, ChevronRight } from 'lucide-react'

export default function SettingsPage() {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const { user } = useAuth()
  const email = user?.email ?? ''

  async function handleDeleteAccount() {
    setDeleting(true)
    setError('')

    try {
      const res = await fetch('/api/account', { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete account')
      }

      const supabase = createClient()
      await supabase.auth.signOut()
      router.push('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setDeleting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <BackLink href="/dashboard" label="Back to dashboard" />
      <h1 className="text-2xl font-bold text-foreground mb-4">Account Settings</h1>
      {email && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Mail size={14} />
          <span>{email}</span>
        </div>
      )}

      {/* Notification preferences */}
      <Link
        href="/settings/notifications"
        className="flex items-center justify-between rounded-xl border border-border bg-card p-6 mb-6 hover:border-[rgba(31,79,53,0.4)] transition-colors group"
      >
        <div className="flex items-start gap-3">
          <Bell size={18} className="text-[#1F4F35] mt-0.5" />
          <div>
            <h2 className="font-semibold text-foreground">Notification preferences</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Manage which non-essential emails you receive.
            </p>
          </div>
        </div>
        <ChevronRight size={18} className="text-muted-foreground group-hover:text-[#1F4F35] transition-colors" />
      </Link>

      {/* Logout */}
      <div className="rounded-xl border border-border bg-card p-6 mb-6">
        <h2 className="font-semibold text-foreground mb-2">Session</h2>
        <p className="text-sm text-muted-foreground mb-4">Log out of your account on this device.</p>
        <Button
          variant="outline"
          onClick={async () => {
            const supabase = createClient()
            await supabase.auth.signOut()
            router.push('/')
          }}
        >
          Log out
        </Button>
      </div>

      {/* Delete Account */}
      <div className="rounded-xl border border-destructive/30 bg-red-flag-bg/30 p-6">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle size={18} className="text-destructive" />
          <h2 className="font-semibold text-foreground">Delete Account</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Permanently delete your account and profile. Your submitted reviews will remain on the platform (they&apos;re anonymous and not linked to your identity publicly).
          This action cannot be undone.
        </p>

        {!showDeleteConfirm ? (
          <Button variant="destructive" onClick={() => setShowDeleteConfirm(true)}>
            <Trash2 size={14} className="mr-2" /> Delete My Account
          </Button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-medium text-destructive">
              Are you sure? This will permanently delete your profile and remove your access.
            </p>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDeleteAccount} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Yes, Delete My Account'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
