'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import { Mail } from 'lucide-react'
import { analytics } from '@/lib/analytics'

function LoginForm() {
  const [method, setMethod] = useState<'magic' | 'password'>('magic')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [magicLinkSent, setMagicLinkSent] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/dashboard'
  // Set by /auth/callback when a magic-link/PKCE exchange fails (e.g. an
  // approval link clicked after the 24h expiry). Surfaced as a friendly,
  // self-serve prompt rather than a raw error code.
  const linkError = searchParams.get('error')

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        // VouchTribe is invite-only - block Supabase from auto-creating an
        // auth user when an unregistered email is submitted. Without this,
        // Supabase silently creates a user, fires the "Confirm Signup"
        // email, and the click flow breaks because the user has no profile.
        shouldCreateUser: false,
        // Magic link MUST go through /auth/callback to exchange the PKCE
        // code for a session BEFORE landing on a protected page. Going
        // straight to /dashboard skipped exchangeCodeForSession, leaving
        // the user un-authed and bouncing back to /login. The intended
        // destination travels via ?next= so the callback can forward
        // there for non-admin/non-brand_rep users.
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirect)}`,
      },
    })

    if (error) {
      // Map "user doesn't exist" / "signups disabled" responses from
      // Supabase into a sentinel state we can render with an apply-CTA.
      // Supabase's exact wording varies by version (gotrue v2.x changes),
      // so we match on the substrings most likely to appear.
      const m = error.message.toLowerCase()
      const isUnregistered =
        m.includes('not allowed') ||
        m.includes('not found') ||
        m.includes('signups not allowed') ||
        m.includes('user not found') ||
        m.includes('invalid login')

      setError(isUnregistered ? 'unregistered' : error.message)
      setLoading(false)
      return
    }

    setMagicLinkSent(true)
    setLoading(false)
  }

  async function handleForgotPassword() {
    if (!email.trim()) {
      setError('Enter your email address above first.')
      return
    }
    setResetLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
    })
    setResetLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    setResetSent(true)
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // Check role to determine redirect
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      // Fire login conversion event before any redirect (which would unmount
      // this component and lose any pending dataLayer pushes).
      analytics.loginCompleted(user.id)
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role === 'admin') {
        router.push('/admin/applications')
        router.refresh()
        return
      }

      if (profile?.role === 'brand_rep') {
        router.push('/brand-portal/dashboard')
        router.refresh()
        return
      }
    }

    router.push(redirect)
    router.refresh()
  }


  if (magicLinkSent) {
    return (
      <div className="w-full max-w-sm text-center">
        <div className="rounded-xl border border-border bg-card p-8">
          <Mail size={32} className="mx-auto text-primary mb-4" />
          <h1 className="text-xl font-bold text-foreground mb-2">Check your email</h1>
          <p className="text-sm text-muted-foreground">
            We sent a login link to <strong>{email}</strong>. Click it to log in - no password needed.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-sm">
      <div className="rounded-xl border border-border bg-card p-8">
        <h1 className="text-xl font-bold text-foreground text-center mb-2">Welcome back</h1>
        <p className="text-sm text-muted-foreground text-center mb-6">
          Enter your email and we&apos;ll send you a login link.
        </p>

        {/* Friendly self-serve prompt when arriving from an expired/invalid
            link (e.g. an approval magic link clicked after 24h). */}
        {linkError && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800 mb-5">
            That login link has expired or already been used. Enter your email below and we&apos;ll send you a fresh one.
          </div>
        )}

        {/* Mutually exclusive: only one form is rendered at a time */}
        {method === 'magic' ? (
          <>
            <form onSubmit={handleMagicLink} className="space-y-4">
              <Input
                id="email"
                type="email"
                label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
              {/* Unregistered emails get a friendly apply-CTA box rather than
                  a raw Supabase error string. Generic auth errors fall through
                  to the red error line below. */}
              {error === 'unregistered' ? (
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 text-sm">
                  <p className="font-medium text-amber-900 mb-1">This email isn&apos;t registered yet.</p>
                  <p className="text-amber-800 mb-3">
                    VouchTribe is invite-only - apply to join the platform first.
                  </p>
                  <Link
                    href="/apply"
                    className="inline-flex items-center gap-1 font-medium text-[#1F4F35] hover:underline"
                  >
                    Apply for access →
                  </Link>
                </div>
              ) : error ? (
                <p className="text-sm text-destructive">{error}</p>
              ) : null}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Sending...' : 'Send login link'}
              </Button>
            </form>
            <button
              type="button"
              onClick={() => { setMethod('password'); setError('') }}
              className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors mt-6 pt-4 border-t border-border cursor-pointer"
            >
              Admin or brand rep? Log in with password →
            </button>
          </>
        ) : (
          <>
            <p className="text-xs text-muted-foreground text-center mb-4">Admin / brand rep login</p>
            {resetSent ? (
              <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-center">
                <p className="font-medium text-green-900 mb-1">Check your email</p>
                <p className="text-green-700">We sent a password reset link to <strong>{email}</strong>.</p>
              </div>
            ) : (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <Input
                  id="email-pw"
                  type="email"
                  label="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
                <div>
                  <Input
                    id="password"
                    type="password"
                    label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={resetLoading}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors mt-1.5 cursor-pointer"
                  >
                    {resetLoading ? 'Sending reset link...' : 'Forgot password?'}
                  </button>
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? 'Logging in...' : 'Log in'}
                </Button>
              </form>
            )}
            <button
              type="button"
              onClick={() => { setMethod('magic'); setError(''); setResetSent(false) }}
              className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors mt-6 pt-4 border-t border-border cursor-pointer"
            >
              ← Back to email login
            </button>
          </>
        )}


      </div>

      <p className="text-center text-sm text-muted-foreground mt-4">
        Don&apos;t have an account?{' '}
        <Link href="/apply" className="text-primary hover:underline">Apply to join</Link>
      </p>

      <p className="text-center text-xs text-muted-foreground mt-2">
        Are you a brand?{' '}
        <Link href="/claim-brand" onClick={() => analytics.ctaClicked('claim_brand', 'login_page')} className="text-primary hover:underline">Claim your brand profile &rarr;</Link>
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-muted-foreground">Loading...</div>}>
      <LoginForm />
    </Suspense>
  )
}
