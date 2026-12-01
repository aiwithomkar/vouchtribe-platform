'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { FOLLOWER_BAND_LABELS, PLATFORM_LABELS } from '@/types/database'
import type { Application, ApplicationStatus } from '@/types/database'
import { formatDate } from '@/lib/utils'
import { CheckCircle, XCircle, Search } from 'lucide-react'

const statusVariant: Record<ApplicationStatus, 'default' | 'warning' | 'success' | 'destructive'> = {
  pending: 'default',
  dm_sent: 'warning',
  verified: 'success',
  rejected: 'destructive',
}

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [bulkLoading, setBulkLoading] = useState(false)
  const [showBulkConfirm, setShowBulkConfirm] = useState<'approve' | 'reject' | null>(null)
  const [search, setSearch] = useState('')

  useEffect(() => { fetchApplications() }, [])

  async function fetchApplications() {
    const supabase = createClient()
    const { data } = await supabase
      .from('applications')
      .select('id, created_at, full_name, email, instagram_handle, platform, niche, follower_band, city, why_join, status, dm_sent_at, verified_at, admin_notes, founding_member')
      .order('created_at', { ascending: false })
    setApplications((data as Application[]) ?? [])
    setLoading(false)
  }

  async function handleAction(id: string, action: string) {
    setActionLoading(id)
    await fetch(`/api/admin/applications/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    await fetchApplications()
    setActionLoading(null)
  }

  const filteredApps = applications.filter(a => {
    if (!search) return true
    const q = search.toLowerCase()
    return a.full_name.toLowerCase().includes(q) || a.instagram_handle.toLowerCase().includes(q) || a.email.toLowerCase().includes(q) || a.city.toLowerCase().includes(q)
  })

  // Bulk actions
  const pendingApps = filteredApps.filter(a => a.status === 'pending')
  const dmSentApps = filteredApps.filter(a => a.status === 'dm_sent')
  const selectableApps = [...pendingApps, ...dmSentApps]
  const allSelected = selectableApps.length > 0 && selectableApps.every(a => selected.has(a.id))

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set())
    } else {
      setSelected(new Set(selectableApps.map(a => a.id)))
    }
  }

  function toggleOne(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function executeBulk(action: string) {
    setBulkLoading(true)
    const ids = Array.from(selected)
    for (const id of ids) {
      await fetch(`/api/admin/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
    }
    setSelected(new Set())
    setShowBulkConfirm(null)
    setBulkLoading(false)
    await fetchApplications()
  }

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading applications...</div>

  return (
    <div>
      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          className="w-full rounded-lg border border-border bg-card pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="Search by name, handle, email, or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-foreground">
          Applications ({filteredApps.length}{search ? ` of ${applications.length}` : ''})
        </h2>

        {/* Bulk actions */}
        {selected.size > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{selected.size} selected</span>
            <Button size="sm" onClick={() => setShowBulkConfirm('approve')}>
              <CheckCircle size={14} className="mr-1" /> Bulk Approve
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setShowBulkConfirm('reject')}>
              <XCircle size={14} className="mr-1" /> Bulk Reject
            </Button>
          </div>
        )}
      </div>

      {/* Bulk confirm modal */}
      {showBulkConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-card rounded-xl border border-border p-6 w-full max-w-sm mx-4 shadow-xl">
            <h3 className="font-semibold text-foreground mb-2">
              {showBulkConfirm === 'approve' ? 'Bulk Approve' : 'Bulk Reject'} {selected.size} applications?
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {showBulkConfirm === 'approve'
                ? 'This will create auth accounts, profiles, and send approval emails for all selected applications.'
                : 'This will reject all selected applications and send rejection emails.'}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowBulkConfirm(null)} className="flex-1">Cancel</Button>
              <Button
                size="sm"
                variant={showBulkConfirm === 'approve' ? 'primary' : 'destructive'}
                onClick={() => executeBulk(showBulkConfirm === 'approve' ? 'verify' : 'reject')}
                disabled={bulkLoading}
                className="flex-1"
              >
                {bulkLoading ? 'Processing...' : `Yes, ${showBulkConfirm} all`}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  className="accent-primary"
                />
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Handle</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Platform</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Followers</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Niche</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Applied</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredApps.map((app) => {
              const isSelectable = app.status === 'pending' || app.status === 'dm_sent'
              return (
                <tr key={app.id} className={`border-b border-border last:border-0 ${selected.has(app.id) ? 'bg-primary-tint' : ''}`}>
                  <td className="px-4 py-3">
                    {isSelectable && (
                      <input
                        type="checkbox"
                        checked={selected.has(app.id)}
                        onChange={() => toggleOne(app.id)}
                        className="accent-primary"
                      />
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {/* Click name → full detail view. We only link the name
                        cell, not the whole row, so the action buttons + the
                        row-select checkbox don't accidentally navigate. */}
                    <Link
                      href={`/admin/applications/${app.id}`}
                      className="hover:text-[#1F4F35] hover:underline"
                    >
                      {app.full_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">@{app.instagram_handle}</td>
                  <td className="px-4 py-3">{PLATFORM_LABELS[app.platform]}</td>
                  <td className="px-4 py-3">{FOLLOWER_BAND_LABELS[app.follower_band]}</td>
                  <td className="px-4 py-3 text-muted-foreground">{app.niche.slice(0, 2).join(', ')}</td>
                  <td className="px-4 py-3">
                    <Badge variant={statusVariant[app.status]}>{app.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(app.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {app.status === 'pending' && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => handleAction(app.id, 'dm_sent')} disabled={actionLoading === app.id}>
                            DM Sent
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleAction(app.id, 'reject')} disabled={actionLoading === app.id}>
                            Reject
                          </Button>
                        </>
                      )}
                      {app.status === 'dm_sent' && (
                        <Button size="sm" onClick={() => handleAction(app.id, 'verify')} disabled={actionLoading === app.id}>
                          Verify
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
