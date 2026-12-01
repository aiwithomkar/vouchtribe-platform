import type { Metadata } from 'next'
import { loadGuidelinesContent } from '@/lib/content-loader'
import { CheckCircle, XCircle, AlertTriangle, Shield, Scale, Clock } from 'lucide-react'

export const metadata: Metadata = {
  title: { absolute: 'Community Guidelines - VouchTribe' },
  description: 'VouchTribe community guidelines for honest, constructive brand reviews. Keep it real, keep it fair, keep it helpful for fellow creators.',
  alternates: { canonical: 'https://vouchtribe.example.invalid/guidelines' },
}

export default async function GuidelinesPage() {
  const content = await loadGuidelinesContent()

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold text-foreground mb-2">Review Guidelines</h1>
      <p className="text-muted-foreground mb-10">
        {content.intro}
      </p>

      {/* What makes a good review */}
      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle size={20} className="text-success" />
          <h2 className="text-xl font-semibold text-foreground">What makes a good review</h2>
        </div>
        <div className="rounded-xl border border-border bg-white p-6 space-y-4">
          {content.good_review_items.map(({ title, description: desc }) => (
            <div key={title} className="flex gap-3">
              <div className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-emerald-50 flex items-center justify-center">
                <CheckCircle size={12} className="text-success" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">{title}</p>
                <p className="text-sm text-muted-foreground mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* What's not allowed */}
      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <XCircle size={20} className="text-destructive" />
          <h2 className="text-xl font-semibold text-foreground">What&apos;s not allowed</h2>
        </div>
        <div className="rounded-xl border border-border bg-white p-6 space-y-4">
          {content.not_allowed_items.map((text) => (
            <div key={text} className="flex gap-3">
              <div className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-red-50 flex items-center justify-center">
                <XCircle size={12} className="text-destructive" />
              </div>
              <p className="text-sm text-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Anonymity */}
      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <Shield size={20} className="text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Your anonymity</h2>
        </div>
        <div className="rounded-xl border border-border bg-white p-6 space-y-3">
          <p className="text-sm text-foreground">{content.anonymity_text}</p>
          <p className="text-sm text-muted-foreground">{content.anonymity_detail}</p>
        </div>
      </section>

      {/* Disputes */}
      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <Scale size={20} className="text-warning" />
          <h2 className="text-xl font-semibold text-foreground">Disputes</h2>
        </div>
        <div className="rounded-xl border border-border bg-white p-6 space-y-3">
          <p className="text-sm text-foreground">
            {content.dispute_text}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <AlertTriangle size={20} className="mx-auto text-warning mb-2" />
              <p className="text-xs font-medium">Review flagged</p>
              <p className="text-xs text-muted-foreground">Badge shown on review</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <Shield size={20} className="mx-auto text-primary mb-2" />
              <p className="text-xs font-medium">Evidence requested</p>
              <p className="text-xs text-muted-foreground">Private, admin-only</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <Clock size={20} className="mx-auto text-muted-foreground mb-2" />
              <p className="text-xs font-medium">Resolved in 7 days</p>
              <p className="text-xs text-muted-foreground">Keep, remove, or modify</p>
            </div>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <div className="rounded-xl bg-muted/50 p-6 text-center">
        <p className="text-xs text-muted-foreground">
          By submitting a review, you confirm it is based on your genuine experience.
          Reviews that violate these guidelines may be removed without notice.
        </p>
      </div>
    </div>
  )
}
