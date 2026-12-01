'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import { Building2, CheckCircle, XCircle } from 'lucide-react'

interface ClaimRow {
  id: string
  created_at: string
  rep_name: string
  rep_email: string
  rep_role: string
  brand_website: string | null
  status: string
  brand_name: string
}

export default function AdminBrandClaimsPage() {
  const [claims, setClaims] = useState<ClaimRow[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [actionError, setActionError] = useState<{ claimId: string; message: string } | null>(null)

  useEffect(() => { loadClaims() }, [])

  async function loadClaims() {
    const supabase = createClient()
    const { data } = await supabase
      .from('brand_claims')
      .select('id, created_at, rep_name, rep_email, rep_role, brand_website, status, brands(name)')
      .order('created_at', { ascending: false })
      .limit(50)

    const rows: ClaimRow[] = (data ?? []).map((r: Record<string, unknown>) => {
      const brand = Array.isArray(r.brands) ? r.brands[0] : r.brands
      return {
        id: r.id as string,
        created_at: r.created_at as string,
        rep_name: r.rep_name as string,
        rep_email: r.rep_email as string,
        rep_role: r.rep_role as string,
        brand_website: r.brand_website as string | null,
        status: r.status as string,
        brand_name: (brand as Record<string, unknown>)?.name as string ?? 'Unknown',
      }
    })

    setClaims(rows)
    setLoading(false)
  }

  async function handleAction(claimId: string, action: 'approve' | 'reject') {
    setActionLoading(claimId)
    setActionError(null)
    const res = await fetch(`/api/brand-claims/${claimId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      setActionError({ claimId, message: body.error ?? `Action failed (${res.status})` })
      setActionLoading(null)
      return
    }
    await loadClaims()
    setActionLoading(null)
  }

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading brand claims...</div>

  const pendingCount = claims.filter(c => c.status === 'pending').length

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Brand Claims</h1>
        <p className="text-sm text-muted-foreground mt-1">{pendingCount} pending claim{pendingCount !== 1 ? 's' : ''}</p>
      </div>

      {claims.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Building2 size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No brand claims yet</h3>
          <p className="text-sm text-muted-foreground">Claims will appear here when brand reps apply.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map((claim) => (
            <div key={claim.id} className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-foreground">{claim.brand_name}</h3>
                  <p className="text-sm text-muted-foreground">Claimed by {claim.rep_name} ({claim.rep_role})</p>
                </div>
                <Badge variant={claim.status === 'pending' ? 'warning' : claim.status === 'approved' ? 'success' : 'destructive'}>
                  {claim.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="text-foreground">{claim.rep_email}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Website</p>
                  <p className="text-foreground">{claim.brand_website || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Filed</p>
                  <p className="text-foreground">{formatDate(claim.created_at)}</p>
                </div>
              </div>

              {claim.status === 'pending' && (
                <div className="pt-3 border-t border-border">
                  {actionError?.claimId === claim.id && (
                    <p className="text-sm text-destructive mb-2">⚠ {actionError.message}</p>
                  )}
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleAction(claim.id, 'approve')} disabled={actionLoading === claim.id}>
                      <CheckCircle size={14} className="mr-1" /> {actionLoading === claim.id ? 'Processing…' : 'Approve'}
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleAction(claim.id, 'reject')} disabled={actionLoading === claim.id}>
                      <XCircle size={14} className="mr-1" /> Reject
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
