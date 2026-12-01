import { createClient } from '@/lib/supabase/server'
import { Clock, Mail } from 'lucide-react'

export default async function BrandPortalPendingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Find the pending claim for this user's email
  let claimInfo: { brand_name: string; submitted: string } | null = null

  if (user?.email) {
    const { data: claim } = await supabase
      .from('brand_claims')
      .select('created_at, brands(name)')
      .eq('rep_email', user.email)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (claim) {
      const brandName = (claim as unknown as { brands: { name: string } | null }).brands?.name ?? 'your brand'
      claimInfo = {
        brand_name: brandName,
        submitted: new Date(claim.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      }
    }
  }

  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 border border-amber-100">
        <Clock size={28} className="text-amber-500" />
      </div>

      <h1 className="text-2xl font-bold text-foreground mb-3">Your claim is being reviewed</h1>

      <p className="text-foreground-body mb-6">
        We&apos;re verifying your identity and email domain. This usually takes less than 48 hours.
      </p>

      {claimInfo && (
        <div className="glass-subtle p-5 text-left mb-6 mx-auto max-w-sm">
          <p className="text-sm text-muted-foreground mb-1">Brand</p>
          <p className="text-base font-semibold text-foreground mb-3">{claimInfo.brand_name}</p>
          <p className="text-sm text-muted-foreground mb-1">Submitted</p>
          <p className="text-base font-semibold text-foreground">{claimInfo.submitted}</p>
        </div>
      )}

      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <Mail size={14} />
        <span>Questions? Contact support@vouchtribe.example.invalid</span>
      </div>
    </div>
  )
}
