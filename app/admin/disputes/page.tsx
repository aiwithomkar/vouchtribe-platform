'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { DisputeStatus } from '@/types/database'
import { formatDate } from '@/lib/utils'
import { AlertTriangle, CheckCircle, Clock, Eye, Scale } from 'lucide-react'

interface DisputeRow {
  id: string
  created_at: string
  reason: string
  status: DisputeStatus
  admin_decision: string | null
  resolved_at: string | null
  brands: { name: string } | { name: string }[] | null
  reviews: { experience_summary: string } | { experience_summary: string }[] | null
}

const statusConfig: Record<DisputeStatus, { label: string; variant: 'warning' | 'default' | 'success' | 'destructive'; icon: typeof Clock }> = {
  open: { label: 'Open', variant: 'warning', icon: AlertTriangle },
  under_review: { label: 'Under Review', variant: 'default', icon: Clock },
  resolved_keep: { label: 'Resolved - Kept', variant: 'success', icon: CheckCircle },
  resolved_remove: { label: 'Resolved - Removed', variant: 'destructive', icon: CheckCircle },
}

export default function AdminDisputesPage() {
  const [disputes, setDisputes] = useState<DisputeRow[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => { fetchDisputes() }, [])

  async function fetchDisputes() {
    const supabase = createClient()
    const { data } = await supabase
      .from('disputes')
      .select('id, created_at, reason, status, admin_decision, resolved_at, brands(name), reviews(experience_summary)')
      .order('created_at', { ascending: false })
      .limit(50)

    setDisputes((data as unknown as DisputeRow[]) ?? [])
    setLoading(false)
  }

  async function handleAction(disputeId: string, action: string) {
    setActionLoading(disputeId)
    await fetch(`/api/admin/disputes/${disputeId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    await fetchDisputes()
    setActionLoading(null)
  }

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading disputes...</div>

  const activeCount = disputes.filter(d => d.status === 'open' || d.status === 'under_review').length

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Disputes</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {activeCount} active dispute{activeCount !== 1 ? 's' : ''} &middot; 7-day resolution SLA
        </p>
      </div>

      {disputes.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Scale size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No disputes</h3>
          <p className="text-sm text-muted-foreground">Disputes will appear here when brands flag reviews.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((dispute) => {
            const config = statusConfig[dispute.status]
            const StatusIcon = config.icon
            const isActioning = actionLoading === dispute.id

            return (
              <div key={dispute.id} className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-foreground">
                      Dispute: {(Array.isArray(dispute.brands) ? dispute.brands[0]?.name : dispute.brands?.name) ?? 'Unknown brand'}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">Filed {formatDate(dispute.created_at)}</p>
                  </div>
                  <Badge variant={config.variant}>
                    <StatusIcon size={12} className="mr-1" />
                    {config.label}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="rounded-lg bg-muted/50 p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Original Review</p>
                    <p className="text-sm text-foreground">
                      {(Array.isArray(dispute.reviews) ? dispute.reviews[0]?.experience_summary : dispute.reviews?.experience_summary) ?? 'Review not available'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Brand&apos;s Dispute Reason</p>
                    <p className="text-sm text-foreground">{dispute.reason}</p>
                  </div>
                </div>

                {dispute.admin_decision && (
                  <div className="rounded-lg bg-muted/50 p-3 mb-4">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Admin Decision</p>
                    <p className="text-sm text-foreground">{dispute.admin_decision}</p>
                  </div>
                )}

                <div className="flex gap-2">
                  {dispute.status === 'open' && (
                    <Button size="sm" variant="outline" onClick={() => handleAction(dispute.id, 'start_review')} disabled={isActioning}>
                      <Eye size={14} className="mr-1" /> Start Review
                    </Button>
                  )}
                  {dispute.status === 'under_review' && (
                    <>
                      <Button size="sm" onClick={() => handleAction(dispute.id, 'resolve_keep')} disabled={isActioning}>
                        <CheckCircle size={14} className="mr-1" /> Keep Review
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleAction(dispute.id, 'resolve_remove')} disabled={isActioning}>
                        Remove Review
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
