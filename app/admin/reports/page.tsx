'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import { Flag, CheckCircle, XCircle, Trash2 } from 'lucide-react'

interface ReportRow {
  id: string
  created_at: string
  reason: string
  details: string | null
  status: string
  review_id: string
  experience_summary: string
  reviewer_follower_band: string
}

const REASON_LABELS: Record<string, string> = {
  fake_review: 'Fake Review',
  promotional: 'Promotional',
  abusive: 'Abusive Language',
  other: 'Other',
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState<ReportRow[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => { loadReports() }, [])

  async function loadReports() {
    const supabase = createClient()
    const { data } = await supabase
      .from('review_reports')
      .select('id, created_at, reason, details, status, review_id, reviews(experience_summary, reviewer_follower_band)')
      .order('created_at', { ascending: false })
      .limit(50)

    const rows: ReportRow[] = (data ?? []).map((r: Record<string, unknown>) => {
      const review = Array.isArray(r.reviews) ? r.reviews[0] : r.reviews
      return {
        id: r.id as string,
        created_at: r.created_at as string,
        reason: r.reason as string,
        details: r.details as string | null,
        status: r.status as string,
        review_id: r.review_id as string,
        experience_summary: (review as Record<string, unknown>)?.experience_summary as string ?? '',
        reviewer_follower_band: (review as Record<string, unknown>)?.reviewer_follower_band as string ?? '',
      }
    })

    setReports(rows)
    setLoading(false)
  }

  async function handleAction(reportId: string, action: 'dismiss' | 'remove') {
    setActionLoading(reportId)
    await fetch('/api/admin/reports', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report_id: reportId, action }),
    })
    await loadReports()
    setActionLoading(null)
  }

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading reports...</div>

  const pendingCount = reports.filter(r => r.status === 'pending').length

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Review Reports</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {pendingCount} pending report{pendingCount !== 1 ? 's' : ''} from creators
        </p>
      </div>

      {reports.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Flag size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No reports</h3>
          <p className="text-sm text-muted-foreground">Reports from creators will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Badge variant={report.status === 'pending' ? 'warning' : report.status === 'reviewed' ? 'destructive' : 'default'}>
                    {report.status}
                  </Badge>
                  <Badge variant="outline">{REASON_LABELS[report.reason] ?? report.reason}</Badge>
                </div>
                <span className="text-xs text-muted-foreground">{formatDate(report.created_at)}</span>
              </div>

              <div className="rounded-lg bg-muted/50 p-3 mb-3">
                <p className="text-xs font-medium text-muted-foreground mb-1">Reported Review</p>
                <p className="text-sm text-foreground">{report.experience_summary}</p>
              </div>

              {report.details && (
                <p className="text-sm text-muted-foreground mb-3">
                  <span className="font-medium">Reporter note:</span> {report.details}
                </p>
              )}

              {report.status === 'pending' && (
                <div className="flex gap-2 pt-3 border-t border-border">
                  <Button variant="outline" size="sm" onClick={() => handleAction(report.id, 'dismiss')} disabled={actionLoading === report.id}>
                    <CheckCircle size={14} className="mr-1" /> Dismiss Report
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleAction(report.id, 'remove')} disabled={actionLoading === report.id}>
                    <Trash2 size={14} className="mr-1" /> Remove Review
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
