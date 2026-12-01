'use client'

import { useState, useEffect } from 'react'
import { SAFE_PROFILE_COLUMNS } from '@/lib/safe-columns'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { FOLLOWER_BAND_LABELS, PLATFORM_LABELS } from '@/types/database'
import type { Profile, UserRole } from '@/types/database'
import { Search, Star } from 'lucide-react'

const roleVariant: Record<UserRole, 'default' | 'success' | 'warning' | 'destructive'> = {
  member: 'default',
  full_member: 'success',
  brand_rep: 'warning',
  admin: 'destructive',
}

export default function AdminMembersPage() {
  const [members, setMembers] = useState<Profile[]>([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      let query = supabase
        .from('profiles')
        .select(SAFE_PROFILE_COLUMNS)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (roleFilter) query = query.eq('role', roleFilter as UserRole)

      const { data } = await query.limit(100)
      setMembers((data as unknown as Profile[]) ?? [])
      setLoading(false)
    }
    load()
  }, [roleFilter])

  const filtered = members.filter((m) => {
    if (search && !m.instagram_handle.toLowerCase().includes(search.toLowerCase()) && !m.city.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading members...</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Members</h1>
          <p className="text-sm text-muted-foreground mt-1">{members.length} verified members</p>
        </div>
        <a href="/api/admin/export?table=members" download>
          <Button variant="outline" size="sm">Export CSV</Button>
        </a>
      </div>

      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            className="w-full rounded-lg border border-border bg-card pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Search by handle or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          options={[
            { value: 'member', label: 'Member' },
            { value: 'full_member', label: 'Full Member' },
            { value: 'brand_rep', label: 'Brand Rep' },
            { value: 'admin', label: 'Admin' },
          ]}
          placeholder="All roles"
          className="w-40"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Handle</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Platform</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Followers</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Niche</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">City</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Role</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Reviews</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr key={m.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">@{m.instagram_handle}</span>
                    {m.is_founding_member && <Star size={14} className="text-secondary" />}
                  </div>
                </td>
                <td className="px-4 py-3">{PLATFORM_LABELS[m.platform]}</td>
                <td className="px-4 py-3">{FOLLOWER_BAND_LABELS[m.follower_band]}</td>
                <td className="px-4 py-3 text-muted-foreground">{m.niche.join(', ')}</td>
                <td className="px-4 py-3">{m.city}</td>
                <td className="px-4 py-3">
                  <Badge variant={roleVariant[m.role]}>{m.role.replace('_', ' ')}</Badge>
                </td>
                <td className="px-4 py-3">{m.review_count}</td>
                <td className="px-4 py-3">
                  <a href={`/admin/members/${m.id}`} className="text-sm text-primary hover:underline">View</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
