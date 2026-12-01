import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BackLink } from "@/components/BackLink"
import { Badge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/utils'
import type { Notification } from '@/types/database'
import { Bell, MessageSquare, AlertTriangle, CheckCircle, Shield } from 'lucide-react'

const iconMap: Record<string, typeof Bell> = {
  new_review_on_brand: MessageSquare,
  dispute_opened: AlertTriangle,
  dispute_resolved: CheckCircle,
  access_unlocked: Shield,
  review_flagged_by_ai: AlertTriangle,
}

const labelMap: Record<string, string> = {
  new_review_on_brand: 'New Review',
  dispute_opened: 'Dispute Opened',
  dispute_resolved: 'Dispute Resolved',
  access_unlocked: 'Access Unlocked',
  review_flagged_by_ai: 'Review Flagged',
}

export default async function NotificationsPage() {
  const supabase = await createClient()
  const isPlaceholder = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder')

  let notifications: Notification[] = []

  if (!isPlaceholder) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data } = await supabase
      .from('notifications')
      .select('id, created_at, user_id, type, payload, is_read')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50)

    notifications = (data as Notification[]) ?? []

    // Mark all as read
    if (notifications.some(n => !n.is_read)) {
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false)
    }
  }

  return (
    <div>
      <BackLink href="/dashboard" label="Back to dashboard" />
      <h1 className="text-2xl font-bold text-foreground mb-2">Notifications</h1>
      <p className="text-muted-foreground mb-8">Updates on brands you&apos;ve reviewed, disputes, and more.</p>

      {notifications.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Bell size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No notifications yet</h3>
          <p className="text-sm text-muted-foreground">
            You&apos;ll see updates here when there&apos;s activity on brands you&apos;ve reviewed.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => {
            const Icon = iconMap[notif.type] ?? Bell
            const label = labelMap[notif.type] ?? notif.type

            const borderColor = notif.type.includes('red_flag') ? 'border-l-red-flag' :
              notif.type.includes('dispute') ? 'border-l-secondary-dark' :
              notif.type.includes('brand') ? 'border-l-primary' : 'border-l-transparent'
            const iconColor = notif.type.includes('red_flag') ? 'text-red-flag' :
              notif.type.includes('dispute') ? 'text-secondary-dark' : 'text-primary'

            return (
              <div
                key={notif.id}
                className={`flex items-start gap-3 py-4 border-b border-muted border-l-2 px-4 ${borderColor} ${
                  notif.is_read ? 'bg-card' : 'bg-background'
                }`}
              >
                <Icon size={16} className={`${iconColor} mt-0.5 shrink-0`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="default">{label}</Badge>
                    {!notif.is_read && <div className="h-2 w-2 rounded-full bg-primary" />}
                  </div>
                  <p className="text-sm text-foreground mt-1">
                    {notif.payload && typeof notif.payload === 'object' && 'message' in notif.payload
                      ? String(notif.payload.message)
                      : `Notification: ${label}`}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{formatDate(notif.created_at)}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
