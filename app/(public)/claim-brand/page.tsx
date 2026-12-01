import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ClaimBrandClient } from './ClaimBrandClient'
import { Clock, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'

export default async function ClaimBrandPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // If logged in, check for existing claims
  if (user?.email) {
    // Check for approved claim → redirect to portal
    const { data: approvedClaim } = await supabase
      .from('brand_claims')
      .select('brand_id, brands(name)')
      .eq('rep_email', user.email)
      .eq('status', 'approved')
      .limit(1)
      .single()

    if (approvedClaim) {
      redirect('/brand-portal/dashboard')
    }

    // Check for pending claim → show status message
    const { data: pendingClaim } = await supabase
      .from('brand_claims')
      .select('created_at, brands(name)')
      .eq('rep_email', user.email)
      .eq('status', 'pending')
      .limit(1)
      .single()

    if (pendingClaim) {
      const claim = pendingClaim as unknown as { created_at: string; brands: { name: string } | null }
      const brandName = claim.brands?.name ?? 'your brand'
      const submitted = new Date(claim.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

      return (
        <div className="mx-auto max-w-lg px-4 py-16 md:py-24 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 border border-amber-100">
            <Clock size={24} className="text-amber-500" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Claim already submitted</h1>
          <p className="text-foreground-body mb-6">
            You have a pending claim for <strong>{brandName}</strong>, submitted on {submitted}. We&apos;ll notify you once it&apos;s reviewed.
          </p>
          <Link href="/brand-portal/pending">
            <Button variant="secondary">Check claim status</Button>
          </Link>
        </div>
      )
    }
  }

  // No existing claim - show the form
  return (
    <ClaimBrandClient
      isLoggedIn={!!user}
      userEmail={user?.email ?? null}
    />
  )
}
