'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/Badge'
import { Select } from '@/components/ui/Select'
import { formatDate } from '@/lib/utils'
import { ScrollText } from 'lucide-react'

interface AuditEntry {
  id: string
  created_at: string
  admin_id: string
  action_type: string
  target_table: string | null
  target_id: string | null
  details: Record<string, unknown> | null
}

const ACTION_LABELS: Record<string, string> = {
  application_dm_sent: 'DM Sent',
  application_verified: 'Application Approved',
  application_rejected: 'Application Rejected',
  brand_merge: 'Brand Merge',
  review_removed: 'Review Removed',
  dispute_resolved: 'Dispute Resolved',
  member_suspended: 'Member Suspended',
}

const ACTION_VARIANTS: Record<string, 'success' | 'destructive' | 'default' | 'warning'> = {
  application_verified: 'success',
  application_rejected: 'destructive',
  brand_merge: 'warning',
  review_removed: 'destructive',
  dispute_resolved: 'default',
}

export default function AuditLogPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [actionFilter, setActionFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      let query = supabase
        .from('audit_log')
        .select('id, created_at, admin_id, action_type, target_table, target_id, details')
        .order('created_at', { ascending: false })
        .limit(100)

      if (actionFilter) query = query.eq('action_type', actionFilter)
      if (dateFrom) query = query.gte('created_at', dateFrom)
      if (dateTo) query = query.lte('created_at', `${dateTo}T23:59:59`)

      const { data } = await query
      setEntries((data as AuditEntry[]) ?? [])
      setLoading(false)
    }
    load()
  }, [actionFilter, dateFrom, dateTo])

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading audit log...</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Audit Log</h1>
          <p className="text-sm text-muted-foreground mt-1">Every admin action is logged here.</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
            placeholder="From"
          />
          <span className="text-muted-foreground text-sm">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
            placeholder="To"
          />
          <Select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            options={Object.entries(ACTION_LABELS).map(([v, l]) => ({ value: v, label: l }))}
            placeholder="All actions"
            className="w-48"
          />
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <ScrollText size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No audit entries yet</h3>
          <p className="text-sm text-muted-foreground">Actions will appear here as admins take them.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Time</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Action</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Target</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Details</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{formatDate(entry.created_at)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={ACTION_VARIANTS[entry.action_type] ?? 'default'}>
                      {ACTION_LABELS[entry.action_type] ?? entry.action_type}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                    {entry.target_table && `${entry.target_table}/${entry.target_id?.slice(0, 8)}`}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground max-w-xs truncate">
                    {entry.details ? JSON.stringify(entry.details) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
