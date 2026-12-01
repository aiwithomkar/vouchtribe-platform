'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { CheckCircle } from 'lucide-react'

// Users land here from the password-reset email link. Supabase exchanges the
// PKCE token in the URL hash for an active session automatically on page load
// via the client-side auth listener. updateUser() then uses that session.

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [sessionReady, setSessionReady] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // The PKCE code was already exchanged by /auth/callback before redirecting
    // here, so a session should be active on mount. Check for it directly —
    // onAuthStateChange/PASSWORD_RECOVERY is only fired in the implicit/hash
    // flow and never fires with PKCE.
    async function checkSession() {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setSessionReady(true)
      } else {
        setError('This reset link has expired or is invalid — request a new one from the login page.')
      }
    }
    checkSession()
  }, [])

  async function handleReset(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)

    if (error) {
      // Common case: reset link expired or already used
      setError(error.message.includes('expired') || error.message.includes('invalid')
        ? 'This reset link has expired or already been used. Request a new one from the login page.'
        : error.message)
      return
    }

    setDone(true)
    // Give the user a moment to read the success message, then send them to login
    setTimeout(() => router.push('/login'), 2500)
  }

  if (done) {
    return (
      <div className="w-full max-w-sm text-center">
        <div className="rounded-xl border border-border bg-card p-8">
          <CheckCircle size={32} className="mx-auto text-primary mb-4" />
          <h1 className="text-xl font-bold text-foreground mb-2">Password updated</h1>
          <p className="text-sm text-muted-foreground">Redirecting you to login…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-sm">
      <div className="rounded-xl border border-border bg-card p-8">
        <h1 className="text-xl font-bold text-foreground text-center mb-2">Set a new password</h1>
        <p className="text-sm text-muted-foreground text-center mb-6">
          Choose a new password for your account.
        </p>

        {error && !sessionReady ? (
          <p className="text-sm text-destructive text-center">{error}</p>
        ) : !sessionReady ? (
          <p className="text-sm text-muted-foreground text-center">Verifying reset link…</p>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <Input
              id="new-password"
              type="password"
              label="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
              minLength={8}
            />
            <Input
              id="confirm-password"
              type="password"
              label="Confirm new password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Same password again"
              required
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Updating…' : 'Update password'}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
