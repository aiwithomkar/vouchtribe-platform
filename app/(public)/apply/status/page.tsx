'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import type { ApplicationStatus } from '@/types/database'
import { Clock, Mail, CheckCircle, XCircle } from 'lucide-react'

const statusConfig: Record<ApplicationStatus, { label: string; variant: 'default' | 'warning' | 'success' | 'destructive'; icon: typeof Clock; description: string }> = {
  pending: { label: 'Pending Review', variant: 'default', icon: Clock, description: 'Your application is in the queue. We review applications within 24-48 hours.' },
  dm_sent: { label: 'DM Sent', variant: 'warning', icon: Mail, description: 'We\'ve sent a verification DM to your Instagram. Please reply "YES" to confirm.' },
  verified: { label: 'Verified', variant: 'success', icon: CheckCircle, description: 'You\'re in! Check your email for login instructions.' },
  rejected: { label: 'Not Approved', variant: 'destructive', icon: XCircle, description: 'Your application wasn\'t approved this time. You can reapply after 30 days.' },
}

export default function StatusPage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<ApplicationStatus | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [checked, setChecked] = useState(false)

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch(`/api/applications/status?email=${encodeURIComponent(email)}`)
      if (!res.ok) {
        const body = await res.json()
        throw new Error(body.error || 'Not found')
      }
      const data = await res.json()
      setStatus(data.status)
      setChecked(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Application not found')
      setChecked(false)
    } finally {
      setLoading(false)
    }
  }

  const config = status ? statusConfig[status] : null
  const StatusIcon = config?.icon ?? Clock

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-2xl font-bold text-foreground mb-2">Check Application Status</h1>
      <p className="text-muted-foreground mb-8">Enter the email you used to apply.</p>

      <form onSubmit={handleCheck} className="space-y-4">
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
        />
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Checking...' : 'Check Status'}
        </Button>
      </form>

      {error && (
        <div className="mt-6 rounded-lg bg-red-flag-bg p-4 text-sm text-red-flag">{error}</div>
      )}

      {checked && config && (
        <div className="mt-8 rounded-xl border border-border bg-white p-6 text-center">
          <StatusIcon size={32} className="mx-auto mb-3 text-muted-foreground" />
          <Badge variant={config.variant} className="mb-3">{config.label}</Badge>
          <p className="text-sm text-muted-foreground">{config.description}</p>
        </div>
      )}
    </div>
  )
}
