import type { Metadata } from 'next'
import { loadSiteSettings } from '@/lib/content-loader'
import { Mail, Clock } from 'lucide-react'

export const metadata: Metadata = {
  title: { absolute: 'Grievance Redressal - VouchTribe' },
  description: "Report issues, raise concerns, or request data removal. VouchTribe's grievance officer is committed to resolving concerns within 15 days.",
  alternates: { canonical: 'https://vouchtribe.example.invalid/grievance' },
}

export default async function GrievancePage() {
  const settings = await loadSiteSettings()

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-bold text-foreground mb-2">Grievance Officer</h1>
      <p className="text-muted-foreground mb-8">
        As required under the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021.
      </p>

      <div className="rounded-xl border border-border bg-card p-8 space-y-4">
        <div>
          <p className="text-sm text-muted-foreground">Grievance Officer</p>
          <p className="font-medium text-foreground">{settings.grievance_officer_name}</p>
        </div>
        <div className="flex items-center gap-2">
          <Mail size={16} className="text-muted-foreground" />
          <p className="text-foreground">{settings.grievance_officer_email}</p>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Grievances will be acknowledged within 48 hours and resolved within 15 working days.</p>
        </div>
      </div>
    </div>
  )
}
