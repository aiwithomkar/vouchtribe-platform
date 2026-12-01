'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/Badge'
import { TrendingUp, TrendingDown, Users, MessageSquare, Building2, AlertTriangle, Crown } from 'lucide-react'

interface Stats {
  totalMembers: number
  totalReviews: number
  totalBrands: number
  redFlagCount: number
  activeDisputes: number
  pendingApplications: number
  foundingMembers: number
  newMembersThisWeek: number
  newReviewsThisWeek: number
}

interface TopBrand {
  name: string
  total_reviews: number
  avg_overall: number | null
}

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [topBrands, setTopBrands] = useState<TopBrand[]>([])
  const [foundingThreshold, setFoundingThreshold] = useState(500)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

      // Read founding member threshold from site_content (admin-editable)
      const { data: settings } = await supabase.from('site_content').select('value').eq('key', 'platform_settings').single()
      const value = settings?.value as { founding_member_threshold?: number } | null
      if (typeof value?.founding_member_threshold === 'number') setFoundingThreshold(value.founding_member_threshold)

      const [members, reviews, brands, redFlags, disputes, pendingApps, founding, newMembers, newReviews, topBrandData] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('reviews').select('*', { count: 'exact', head: true }).eq('is_removed', false),
        supabase.from('brands').select('*', { count: 'exact', head: true }).gt('total_reviews', 0),
        supabase.from('brands').select('*', { count: 'exact', head: true }).eq('is_red_flagged', true),
        supabase.from('disputes').select('*', { count: 'exact', head: true }).in('status', ['open', 'under_review']),
        supabase.from('applications').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('is_founding_member', true),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('is_active', true).gte('created_at', oneWeekAgo),
        supabase.from('reviews').select('*', { count: 'exact', head: true }).eq('is_removed', false).gte('created_at', oneWeekAgo),
        supabase.from('brands').select('name, total_reviews, avg_overall').gt('total_reviews', 0).order('total_reviews', { ascending: false }).limit(5),
      ])

      setStats({
        totalMembers: members.count ?? 0,
        totalReviews: reviews.count ?? 0,
        totalBrands: brands.count ?? 0,
        redFlagCount: redFlags.count ?? 0,
        activeDisputes: disputes.count ?? 0,
        pendingApplications: pendingApps.count ?? 0,
        foundingMembers: founding.count ?? 0,
        newMembersThisWeek: newMembers.count ?? 0,
        newReviewsThisWeek: newReviews.count ?? 0,
      })

      setTopBrands((topBrandData.data as TopBrand[]) ?? [])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading analytics...</div>
  if (!stats) return null

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Live platform metrics.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Members', value: stats.totalMembers, change: `+${stats.newMembersThisWeek} this week`, icon: Users },
          { label: 'Reviews Submitted', value: stats.totalReviews, change: `+${stats.newReviewsThisWeek} this week`, icon: MessageSquare },
          { label: 'Brands Reviewed', value: stats.totalBrands, change: null, icon: Building2 },
          { label: 'Active Red Flags', value: stats.redFlagCount, change: null, icon: AlertTriangle },
        ].map(({ label, value, change, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <Icon size={20} className="text-muted-foreground" />
              {change && <TrendingUp size={16} className="text-success" />}
            </div>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{label}</p>
            {change && <p className="text-xs text-success mt-1">{change}</p>}
          </div>
        ))}
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="rounded-xl border border-border bg-card p-5">
          <Crown size={20} className="text-secondary mb-2" />
          <p className="text-2xl font-bold">{stats.foundingMembers}</p>
          <p className="text-xs text-muted-foreground">Founding Members ({Math.max(0, foundingThreshold - stats.foundingMembers)} spots left)</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <Users size={20} className="text-warning mb-2" />
          <p className="text-2xl font-bold">{stats.pendingApplications}</p>
          <p className="text-xs text-muted-foreground">Pending Applications</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <AlertTriangle size={20} className="text-destructive mb-2" />
          <p className="text-2xl font-bold">{stats.activeDisputes}</p>
          <p className="text-xs text-muted-foreground">Active Disputes</p>
        </div>
      </div>

      {/* Top Brands */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold mb-4">Top Reviewed Brands</h2>
        <div className="space-y-3">
          {topBrands.map((brand, i) => (
            <div key={brand.name} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-muted-foreground w-5">{i + 1}</span>
                <span className="text-sm font-medium text-foreground">{brand.name}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">{brand.total_reviews} reviews</span>
                <Badge variant={(brand.avg_overall ?? 0) >= 4 ? 'success' : (brand.avg_overall ?? 0) >= 3 ? 'default' : 'destructive'}>
                  {brand.avg_overall?.toFixed(1) ?? '-'}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
